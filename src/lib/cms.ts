import { createClient } from './supabase/client'

export async function getSiteContent() {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('site_content')
    .select('key, content')

  if (error) {
    console.error('Error fetching site content:', error)
    return {}
  }

  return data.reduce((acc: any, curr: any) => {
    acc[curr.key] = curr.content
    return acc
  }, {})
}
