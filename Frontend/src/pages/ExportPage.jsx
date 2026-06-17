import { ExportCenter } from '../components/export/ExportCenter';

export default function ExportPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Export Center</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Export your compliance data in CSV or JSON format. Select the entity type and
          optional date range, then click Export to download the file.
        </p>
      </div>

      <ExportCenter />
    </div>
  );
}
