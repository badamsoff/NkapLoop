import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useCMS() {
  const [content, setContent] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchCMS() {
      const { data } = await supabase.from('site_content').select('key, content')
      if (data) {
        const cmsMap = data.reduce((acc: any, item: any) => {
          acc[item.key] = item.content
          return acc
        }, {})
        setContent(cmsMap)
      }
      setLoading(false)
    }
    fetchCMS()
  }, [])

  const get = (key: string, defaultValue: string = '') => {
    return content[key] || defaultValue
  }

  return { get, loading, content }
}
