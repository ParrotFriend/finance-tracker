import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export const useData = (table) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = async () => {
    try {
      setLoading(true)
      const { data: result, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

      if (error) throw error

        console.log(
          table,
          "Fetched:",
          result?.length,
          "Total:",
          count
        )

        setData(result || [])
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
