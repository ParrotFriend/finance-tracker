import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useData = (table) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
  try {
    setLoading(true)

    let allData = []
    let from = 0
    const pageSize = 1000

    while (true) {
      const { data: result, error } = await supabase
        .from(table)
        .select('*')
        .order('created_at', { ascending: false })
        .range(from, from + pageSize - 1)

      if (error) throw error

      allData = [...allData, ...(result || [])]

      if (!result || result.length < pageSize) {
        break
      }

      from += pageSize
    }

    console.log(table, "TOTAL LOADED:", allData.length)

    setData(allData)

  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchData()

    // Subscribe to realtime changes
    const channel = supabase
      .channel(`${table}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
        },
        () => {
          fetchData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table])

  const insert = async (values) => {
    const { data, error } = await supabase
      .from(table)
      .insert([values])
      .select()

    if (error) throw error
    return data
  }

  const update = async (id, values) => {
    const { data, error } = await supabase
      .from(table)
      .update(values)
      .eq('id', id)
      .select()

    if (error) throw error
    return data
  }

  const remove = async (id) => {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  return {
    data,
    loading,
    error,
    insert,
    update,
    remove,
    refresh: fetchData,
  }
}
