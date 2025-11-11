import React from 'react';

export const ListNumberIconSvg: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M7 4.75a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5h-9.5A.75.75 0 017 4.75zM7 9.75a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5h-9.5A.75.75 0 017 9.75zM7 14.75a.75.75 0 01.75-.75h9.5a.75.75 0 010 1.5h-9.5A.75.75 0 017 14.75z" />
    <text x="1" y="6" fontSize="4" fontFamily="monospace" fontWeight="bold" fill="currentColor">1.</text>
    <text x="1" y="11" fontSize="4" fontFamily="monospace" fontWeight="bold" fill="currentColor">2.</text>
    <text x="1" y="16" fontSize="4" fontFamily="monospace" fontWeight="bold" fill="currentColor">3.</text>
  </svg>
);
