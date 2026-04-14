import React from 'react'

export const Select = ({ 
  label, 
  options = [], 
  value, 
  onChange, 
  className = '',
  required = false,
  placeholder = 'Select...',
  ...props 
}) => {
  return (
    <div className={className}>
      {label && <label className="label">{label} {required && <span className="text-danger-500">*</span>}</label>}
      <select
        value={value}
        onChange={onChange}
        required={required}
        className="input cursor-pointer"
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option, index) => (
          <option key={index} value={typeof option === 'object' ? option.value : option}>
            {typeof option === 'object' ? option.label : option}
          </option>
        ))}
      </select>
    </div>
  )
}
