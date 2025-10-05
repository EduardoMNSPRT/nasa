
import React from 'react';

export const WindIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M9.59 4.59A2 2 0 1 1 11 8H2" />
    <path d="M12.59 16.59A2 2 0 1 0 14 20H2" />
    <path d="M2 12h17.59a2 2 0 1 1 0 4H2" />
  </svg>
);
