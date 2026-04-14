import React, { useState, useRef, useEffect } from 'react'

export const Input = ({ 
  label, 
  suggestions = [], 
  value, 
  onChange, 
  type = 'text',
  className = '',
  required = false,
  ...props 
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredSuggestions, setFilteredSuggestions] = useState([])
  const inputRef = useRef(null)
  const suggestionsRef = useRef(null)

  useEffect(() => {
    if (value && suggestions.length > 0) {
      const filtered = suggestions.filter(s => 
        s.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5)
      setFilteredSuggestions(filtered)
    } else {
      setFilteredSuggestions([])
    }
  }, [value, suggestions])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        inputRef.current && 
        !inputRef.current.contains(event.target) &&
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectSuggestion = (suggestion) => {
    onChange({ target: { value: suggestion } })
    setShowSuggestions(false)
  }

  return (
    <div className={`relative ${className}`}>
      {label && <label className="label">{label} {required && <span className="text-danger-500">*</span>}</label>}
      <input
        ref={inputRef}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setShowSuggestions(true)}
        required={required}
        className="input"
        {...props}
      />
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-lg shadow-lg max-h-48 overflow-y-auto"
        >
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={index}
              onClick={() => handleSelectSuggestion(suggestion)}
              className="px-4 py-2 hover:bg-primary-50 cursor-pointer transition-colors"
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
