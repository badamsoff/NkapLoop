'use client'

import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Navbar from './Navbar'
import Footer from './Footer'

export default function ConditionalWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
      } catch (error) {
        console.error('Error fetching user:', error)
      } finally {
        setLoading(false)
      }
    }
    
    checkUser()
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const isDashboardRoute = pathname.startsWith('/dashboard')
  
  // Hide only if we are on a dashboard route AND the user is logged in
  // We add a loading check to avoid flickering on dashboard routes
  const shouldHide = isDashboardRoute && (loading || !!user)

  return (
      <>
        {!shouldHide && <Navbar />}
        <main className={!shouldHide ? "min-h-screen pt-24 pb-16" : "min-h-screen"}>
          {children}
        </main>
        {!shouldHide && <Footer />}
      </>
    )
}
