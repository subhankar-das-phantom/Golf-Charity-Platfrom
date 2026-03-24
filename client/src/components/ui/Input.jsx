import React from 'react';
import { twMerge } from 'tailwind-merge';

const Input = React.forwardRef(({ label, error, className, id, ...props }, ref) => {
  const inputId = id || props.name;
  
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label htmlFor={inputId} className="text-sm font-medium text-gray-300">{label}</label>}
      <input
        ref={ref}
        id={inputId}
        className={twMerge(
          "bg-[#111810] border border-[#1a2e1a] text-white text-sm rounded-xl focus:ring-[#16a34a] focus:border-[#16a34a] block w-full p-2.5 outline-none transition-colors",
          error && "border-red-500 focus:ring-red-500 focus:border-red-500",
          className
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
