import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useSuggestions = (table, field) => {
  const [suggestions, setSuggestions] = useState([])

  useEffect(() => {
    const fetchSuggestions = async () => {
      const { data } = await supabase
        .from(table)
        .select(field)
        .order('created_at', { ascending: false })
        .limit(100)

      if (data) {
        const unique = [...new Set(data.map(item => item[field]).filter(Boolean))]
        setSuggestions(unique)
      }
    }

    fetchSuggestions()
  }, [table, field])

  return suggestions
}
