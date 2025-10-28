
import React from 'react';

export const CopyIconSvg: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path
      fillRule="evenodd"
      d="M16.5 3H10.5C8.84315 3 7.5 4.34315 7.5 6V10.5H6C4.34315 10.5 3 11.8431 3 13.5V21C3 22.6569 4.34315 24 6 24H13.5C15.1569 24 16.5 22.6569 16.5 21V16.5H18C19.6569 16.5 21 15.1569 21 13.5V6C21 4.34315 19.6569 3 18 3H16.5ZM15 13.5C15 14.3284 14.3284 15 13.5 15H6C5.17157 15 4.5 14.3284 4.5 13.5V13.5C4.5 12.6716 5.17157 12 6 12H13.5C14.3284 12 15 12.6716 15 13.5V13.5ZM18 4.5C18.8284 4.5 19.5 5.17157 19.5 6V13.5C19.5 14.3284 18.8284 15 18 15H16.5V10.5C16.5 8.84315 15.1569 7.5 13.5 7.5H10.5V6C10.5 5.17157 11.1716 4.5 12 4.5H18Z"
      clipRule="evenodd"
    />
  </svg>
);
