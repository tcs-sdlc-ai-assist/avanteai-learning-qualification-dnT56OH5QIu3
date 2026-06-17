import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import Icon from '../common/Icon';

const NAV_LINKS = [
  { to: '/dashboard', icon: 'home', label: 'Dashboard' },
  { to: '/programs', icon: 'clipboard-list', label: 'Programs' },
  { to: '/policies', icon: 'shield-check', label: 'Policies' },
  { to: '/evidence', icon: 'upload', label: 'Evidence Upload' },
  { to: '/exceptions', icon: 'alert-triangle', label: 'Exception Queue' },
  { to: '/audit', icon: 'eye', label: 'Audit Log' },
  { to: '/export', icon: 'download', label: 'Export Center' },
  { to: '/notifications', icon: 'bell', label: 'Notifications' },
];

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === '/dashboard'}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150 ${
          isActive
            ? 'bg-primary-50 text-primary-700'
            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
        }`
      }
      aria-current={({ isActive }) => (isActive ? 'page' : undefined)}
    >
      <Icon name={icon} size={20} />
      <span>{label}</span>
    </NavLink>
  );
}

NavItem.propTypes = {
  to: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

function Sidebar({ isOpen, onClose }) {
  const handleOverlayClick = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleOverlayKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose],
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={handleOverlayClick}
          onKeyDown={handleOverlayKeyDown}
          role="button"
          tabIndex={-1}
          aria-label="Close navigation"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 z-40 flex h-[calc(100vh-4rem)] w-64 flex-col border-r border-neutral-200 bg-white transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Main navigation"
      >
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col gap-1" role="list">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavItem to={link.to} icon={link.icon} label={link.label} />
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default Sidebar;
