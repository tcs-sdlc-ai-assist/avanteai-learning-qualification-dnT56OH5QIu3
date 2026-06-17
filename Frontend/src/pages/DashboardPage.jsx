import { useState, useEffect } from 'react';
import {
  Card,
  LoadingSpinner,
  Alert,
  StatusBadge,
  Button,
} from '../components/common';
import { getAnalytics } from '../services/dashboardApi';
import { useAuth } from '../context/AuthContext';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatPercent, formatDate } from '../utils/formatters';

const CHART_COLORS = {
  green: '#16a34a',
  yellow: '#d97706',
  blue: '#2563eb',
  red: '#dc2626',
  neutral: '#e5e7eb',
};

const ACTION_ICON_MAP = {
  created: (
    <svg className="h-5 w-5 text-success" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
    </svg>
  ),
  updated: (
    <svg className="h-5 w-5 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  approved: (
    <svg className="h-5 w-5 text-success" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  rejected: (
    <svg className="h-5 w-5 text-error" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const DEFAULT_ACTIVITY_ICON = (
  <svg className="h-5 w-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

function TrendArrow({ direction }) {
  if (direction === 'up') {
    return (
      <svg className="h-4 w-4 text-success" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
      </svg>
    );
  }
  if (direction === 'down') {
    return (
      <svg className="h-4 w-4 text-error" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
    </svg>
  );
}

function getComplianceColor(value) {
  if (value > 80) return 'text-success';
  if (value > 60) return 'text-warning';
  return 'text-error';
}

function getComplianceBg(value) {
  if (value > 80) return 'bg-success-light';
  if (value > 60) return 'bg-warning-light';
  return 'bg-error-light';
}

function KpiCard({ label, value, color, bgColor, trend, icon }) {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-neutral-500">{label}</p>
          <p className={`mt-1 text-3xl font-bold ${color}`}>{value}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bgColor}`}>
          {icon}
        </div>
      </div>
      {trend !== undefined && trend !== null && (
        <div className="mt-3 flex items-center gap-1 text-xs text-neutral-500">
          <TrendArrow direction={trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral'} />
          <span>{trend > 0 ? `+${trend}%` : trend < 0 ? `${trend}%` : 'No change'} from last period</span>
        </div>
      )}
    </Card>
  );
}

function ComplianceDonutLabel({ viewBox, value }) {
  const { cx, cy } = viewBox;
  return (
    <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central">
      <tspan x={cx} dy="-0.3em" className="fill-neutral-900 text-2xl font-bold">
        {formatPercent(value)}
      </tspan>
      <tspan x={cx} dy="1.5em" className="fill-neutral-500 text-xs">
        Compliance
      </tspan>
    </text>
  );
}

function SkeletonCards() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i}>
          <div className="animate-pulse space-y-3">
            <div className="h-3 w-24 rounded bg-neutral-200" />
            <div className="h-8 w-16 rounded bg-neutral-200" />
            <div className="h-3 w-32 rounded bg-neutral-200" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getAnalytics();
      setAnalytics(response.data);
    } catch (err) {
      const message =
        err?.response?.data?.message || 'Failed to load dashboard analytics. Please try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1>Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">Loading your dashboard…</p>
        </div>
        <SkeletonCards />
        <LoadingSpinner size="lg" className="py-12" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1>Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </p>
        </div>
        <Alert variant="error" title="Error Loading Dashboard">
          <p>{error}</p>
          <Button
            variant="danger"
            size="sm"
            className="mt-3"
            onClick={fetchData}
          >
            Retry
          </Button>
        </Alert>
      </div>
    );
  }

  const compliancePercent = analytics?.compliancePercent ?? 0;
  const pendingExceptions = analytics?.pendingExceptions ?? 0;
  const overdueItems = analytics?.overdueItems ?? 0;
  const slaBreached = analytics?.slaBreached ?? 0;
  const complianceTrend = analytics?.complianceTrend ?? null;
  const pendingTrend = analytics?.pendingTrend ?? null;
  const overdueTrend = analytics?.overdueTrend ?? null;
  const slaTrend = analytics?.slaTrend ?? null;

  const donutData = [
    { name: 'Validated', value: compliancePercent },
    { name: 'Remaining', value: Math.max(0, 100 - compliancePercent) },
  ];

  const exceptionTrends = analytics?.exceptionTrends ?? [];
  const recentActivities = analytics?.recentActivities ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1>Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Welcome back{user?.name ? `, ${user.name}` : ''}. Here is your compliance overview.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Compliance Rate"
          value={formatPercent(compliancePercent)}
          color={getComplianceColor(compliancePercent)}
          bgColor={getComplianceBg(compliancePercent)}
          trend={complianceTrend}
          icon={
            <svg className={`h-5 w-5 ${getComplianceColor(compliancePercent)}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
            </svg>
          }
        />
        <KpiCard
          label="Pending Exceptions"
          value={pendingExceptions}
          color="text-warning"
          bgColor="bg-warning-light"
          trend={pendingTrend}
          icon={
            <svg className="h-5 w-5 text-warning" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <KpiCard
          label="Overdue Items"
          value={overdueItems}
          color={overdueItems > 0 ? 'text-error' : 'text-neutral-900'}
          bgColor={overdueItems > 0 ? 'bg-error-light' : 'bg-neutral-100'}
          trend={overdueTrend}
          icon={
            <svg className={`h-5 w-5 ${overdueItems > 0 ? 'text-error' : 'text-neutral-500'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
            </svg>
          }
        />
        <KpiCard
          label="SLA Breached"
          value={slaBreached}
          color={slaBreached > 0 ? 'text-error' : 'text-neutral-900'}
          bgColor={slaBreached > 0 ? 'bg-error-light' : 'bg-neutral-100'}
          trend={slaTrend}
          icon={
            <svg className={`h-5 w-5 ${slaBreached > 0 ? 'text-error' : 'text-neutral-500'}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 17h.01" />
            </svg>
          }
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Compliance Donut */}
        <Card title="Compliance Overview">
          <div className="flex items-center justify-center" style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  <Cell fill={CHART_COLORS.green} />
                  <Cell fill={CHART_COLORS.neutral} />
                </Pie>
                <Tooltip
                  formatter={(value) => formatPercent(value)}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                />
                <Legend />
                <Pie
                  data={[{ value: 100 }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius={0}
                  dataKey="value"
                  isAnimationActive={false}
                >
                  <Cell fill="transparent" />
                </Pie>
                {/* Center label rendered via custom label */}
                <text
                  x="50%"
                  y="45%"
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-neutral-900 text-2xl font-bold"
                >
                  {formatPercent(compliancePercent)}
                </text>
                <text
                  x="50%"
                  y="55%"
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-neutral-500 text-xs"
                >
                  Compliance
                </text>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Exception Trends Bar Chart */}
        <Card title="Exception Trends">
          <div style={{ height: 280 }}>
            {exceptionTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={exceptionTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#6b7280" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }} />
                  <Legend />
                  <Bar dataKey="Pending" fill={CHART_COLORS.yellow} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Approved" fill={CHART_COLORS.green} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Overridden" fill={CHART_COLORS.blue} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Rejected" fill={CHART_COLORS.red} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-500">
                No exception trend data available.
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card title="Recent Activity">
        {recentActivities.length > 0 ? (
          <ul className="divide-y divide-neutral-100" role="list">
            {recentActivities.map((activity, index) => (
              <li
                key={activity.id ?? index}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex-shrink-0 pt-0.5">
                  {ACTION_ICON_MAP[activity.action?.toLowerCase()] || DEFAULT_ACTIVITY_ICON}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-neutral-900">
                    <span className="font-medium">{activity.userName}</span>{' '}
                    <span className="text-neutral-600">{activity.action}</span>{' '}
                    <span className="font-medium">{activity.entity}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {formatDate(activity.timestamp)}
                  </p>
                </div>
                {activity.status && (
                  <div className="flex-shrink-0">
                    <StatusBadge status={activity.status} size="sm" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center py-8 text-sm text-neutral-500">
            <svg className="mr-2 h-5 w-5 text-neutral-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
            </svg>
            No recent activity to display.
          </div>
        )}
      </Card>
    </div>
  );
}
