import React from 'react';
import { twMerge } from 'tailwind-merge';

const Button = ({ children, variant = 'primary', className, isLoading, ...props }) => {
  const baseStyles = "inline-flex items-center justify-center rounded-full font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0f0a] disabled:opacity-50 disabled:pointer-events-none";
  
  const variants = {
    primary: "bg-[#16a34a] hover:bg-[#22c55e] text-white shadow-lg shadow-[#16a34a]/20 focus:ring-[#16a34a]",
    secondary: "bg-[#111810] hover:bg-[#1a2e1a] text-white border border-[#1a2e1a] focus:ring-[#1a2e1a]",
    outline: "bg-transparent border border-[#16a34a]/50 text-[#16a34a] hover:bg-[#16a34a]/10 focus:ring-[#16a34a]",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20 focus:ring-red-500"
  };

  const sizes = {
    sm: "px-4 py-1.5 text-sm",
    md: "px-6 py-2.5 text-base",
    lg: "px-8 py-3 text-lg"
  };

  return (
    <button 
      className={twMerge(baseStyles, variants[variant], sizes[props.size || 'md'], className)}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
         <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-current mr-2"></span>
      ) : null}
      {children}
    </button>
  );
};

export default Button;
