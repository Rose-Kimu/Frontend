import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export default function Input({ label, error, className = '', ...rest }: InputProps) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-semibold text-text-primary">
          {label}
        </label>
      )}
      <input
        className={`rounded-lg px-4 py-3 border border-border bg-input-bg text-sm font-semibold outline-none focus:border-border-active transition-colors ${className}`}
        {...rest}
      />
      {error && (
        <p className="text-red-600 font-bold text-xs mt-1">{error}</p>
      )}
    </div>
  )
}
