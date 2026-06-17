import React from 'react';
import PropTypes from 'prop-types';
import { Button } from './Button';

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && (
        <div className="mb-4 text-neutral-400" aria-hidden="true">
          {icon}
        </div>
      )}
      {title && (
        <h3 className="mb-1 text-lg font-semibold text-neutral-900">{title}</h3>
      )}
      {description && (
        <p className="mb-4 max-w-sm text-sm text-neutral-500">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string,
  description: PropTypes.string,
  actionLabel: PropTypes.string,
  onAction: PropTypes.func,
};
