import { useState, useRef, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import Icon from '../common/Icon';
import { useAuth } from '../../context/AuthContext';

function Header({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleClickOutside = useCallback((event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setDropdownOpen(false);
    }
  }, []);

  useEffect(() => {
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen, handleClickOutside]);

  const handleKeyDown = useCallback((event) => {
    if (event.key === 'Escape') {
      setDropdownOpen(false);
    }
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex h-16 items-center justify-between bg-white px-4 shadow-nav">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 lg:hidden"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          <Icon name="menu" size={24} />
        </button>
        <span className="text-xl font-bold tracking-tight text-primary-700">
          Avante.AI
        </span>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="relative rounded-md p-2 text-neutral-600 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
          aria-label="Notifications"
        >
          <Icon name="bell" size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-error" />
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            className="flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            onClick={() => setDropdownOpen((prev) => !prev)}
            onKeyDown={handleKeyDown}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
          >
            <span className="hidden sm:inline">{user?.name || 'User'}</span>
            <Icon name="chevron-down" size={16} />
          </button>

          {dropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-56 origin-top-right rounded-md border border-neutral-200 bg-white py-1 shadow-card"
              role="menu"
              aria-orientation="vertical"
            >
              <div className="border-b border-neutral-200 px-4 py-3">
                <p className="text-sm font-medium text-neutral-900">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs text-neutral-500">
                  {user?.role || 'Role'}
                </p>
              </div>
              <button
                type="button"
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100"
                role="menuitem"
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                }}
              >
                <Icon name="logout" size={16} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  onMenuToggle: PropTypes.func.isRequired,
};

export default Header;
