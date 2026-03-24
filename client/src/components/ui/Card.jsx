import React from 'react';
import { twMerge } from 'tailwind-merge';

export const Card = ({ children, className, ...props }) => {
  return (
    <div className={twMerge("bg-[#111810] border border-[#1a2e1a] rounded-2xl overflow-hidden shadow-xl", className)} {...props}>
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className }) => (
  <div className={twMerge("px-6 py-5 border-b border-[#1a2e1a]", className)}>{children}</div>
);

export const CardTitle = ({ children, className }) => (
  <h3 className={twMerge("text-lg font-semibold text-white", className)}>{children}</h3>
);

export const CardContent = ({ children, className }) => (
  <div className={twMerge("p-6", className)}>{children}</div>
);

export const CardFooter = ({ children, className }) => (
  <div className={twMerge("px-6 py-4 border-t border-[#1a2e1a] bg-[#0a0f0a]/30", className)}>{children}</div>
);
