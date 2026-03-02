import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
  children: React.ReactNode
}

export default function Button({ 
  children, 
  variant = 'primary', 
  className = '', 
  disabled,
  ...rest 
}: ButtonProps) {
  const baseClass = 'w-full text-sm py-3 rounded-lg font-bold transition-all'
  
  const variantClass = disabled
    ? 'bg-border text-text-secondary cursor-not-allowed'
    : variant === 'primary'
    ? 'bg-gradient-to-r from-[#2663EB] to-[#5187FF] text-white hover:opacity-90'
    : 'bg-gray-200 text-text-primary hover:bg-gray-300'

  return (
    <button
      disabled={disabled}
      className={`${baseClass} ${variantClass} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
