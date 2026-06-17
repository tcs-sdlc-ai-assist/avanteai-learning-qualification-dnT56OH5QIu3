import React from 'react';
import PropTypes from 'prop-types';

export function Card({ title, children, footer, className = '' }) {
  return (
    <div
      className={`rounded-card border border-neutral-200 bg-white shadow-card transition-shadow duration-200 hover:shadow-card-hover ${className}`}
    >
      {title && (
        <div className="border-b border-neutral-200 px-6 py-4">
          <h3 className="text-lg font-semibold text-neutral-900">{title}</h3>
        </div>
      )}
      <div className="px-6 py-4">{children}</div>
      {footer && (
        <div className="border-t border-neutral-200 px-6 py-4">{footer}</div>
      )}
    </div>
  );
}

Card.propTypes = {
  title: PropTypes.node,
  children: PropTypes.node.isRequired,
  footer: PropTypes.node,
  className: PropTypes.string,
};
