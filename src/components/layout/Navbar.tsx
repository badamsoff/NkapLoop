'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Leaf, Recycle, RefreshCcw, User, Menu, X, ArrowRight, LayoutDashboard, LogOut, BookOpen, ShieldAlert } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import NotificationBell from './NotificationBell'
import { useCMS } from '@/hooks/useCMS'

export default function Navbar() {
  const { get } = useCMS()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    
      // Check auth
      const fetchUser = async () => {
        const { data } = await supabase.auth.getUser()
        const user = data?.user
        setUser(user)
        if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()
        setProfile(profile)
      }
    }
    
    fetchUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user ?? null
      setUser(user)
      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()
        setProfile(profile)
      } else {
        setProfile(null)
      }
    })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

    const navLinks = [
      { name: 'Marketplace', href: '/marketplace', icon: Recycle },
      { name: 'Blog', href: '/blog', icon: BookOpen },
      { name: 'À propos', href: '/about', icon: RefreshCcw },
    ]

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        isScrolled ? "bg-background/80 backdrop-blur-xl shadow-soft py-4" : "bg-transparent py-8"
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500 shadow-soft border border-white/20 overflow-hidden">
            {get('site_logo') ? (
              <img src={get('site_logo')} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-secondary font-black text-2xl uppercase tracking-tighter">{get('site_name', 'N')[0]}</span>
            )}
          </div>
          <span className="text-3xl font-black tracking-tighter text-primary uppercase leading-none">{get('site_name', 'NkapLoop')}</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center space-x-12 bg-primary/5 px-10 py-3 rounded-full border border-primary/10 shadow-inner">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              className="text-primary/60 hover:text-primary font-black uppercase tracking-widest text-[10px] transition-all flex items-center space-x-3"
            >
              <link.icon className="w-4 h-4" />
              <span>{link.name}</span>
            </Link>
          ))}
        </nav>

          <div className="hidden lg:flex items-center space-x-6">
            {user ? (
              <div className="flex items-center space-x-6">
                <NotificationBell />
                {profile?.role === 'admin' && (
                  <Link 
                    href="/dashboard/admin" 
                    className="bg-accent text-white px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center space-x-3 hover:bg-primary transition-all shadow-deep active:scale-95 border border-white/20"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <Link 
                  href="/dashboard" 
                  className="bg-primary text-secondary px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center space-x-3 hover:bg-accent hover:text-white transition-all shadow-deep active:scale-95 border border-white/20"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Mon Espace</span>
                </Link>

              <button 
                onClick={handleLogout}
                className="p-3.5 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-soft active:scale-95"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="text-primary font-black uppercase tracking-widest text-[10px] hover:text-accent transition-colors">
                Connexion
              </Link>
              <Link href="/register" className="bg-primary text-secondary px-10 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center space-x-3 hover:shadow-deep transition-all active:scale-95 shadow-soft">
                <span>Démarrer</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button 
          className="lg:hidden text-primary p-3 bg-primary/5 rounded-2xl"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-primary/20 backdrop-blur-md z-[-1]"
            />
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="lg:hidden absolute top-full left-0 right-0 bg-white border-b-4 border-primary shadow-deep overflow-hidden"
            >
              <div className="container mx-auto px-6 py-12 flex flex-col space-y-8">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    className="text-2xl font-black text-primary uppercase tracking-tighter flex items-center justify-between group"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>{link.name}</span>
                    <link.icon className="w-6 h-6 text-accent group-hover:rotate-12 transition-transform" />
                  </Link>
                ))}
                <hr className="border-border/50" />
                  {user ? (
                    <div className="space-y-4">
                      {profile?.role === 'admin' && (
                        <Link 
                          href="/dashboard/admin" 
                          className="w-full bg-accent text-white text-center py-6 rounded-3xl text-xl font-black uppercase tracking-widest shadow-deep flex items-center justify-center space-x-4 mb-4"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <ShieldAlert className="w-6 h-6" />
                          <span>Administration</span>
                        </Link>
                      )}
                      <Link 
                        href="/dashboard" 
                        className="w-full bg-primary text-secondary text-center py-6 rounded-3xl text-xl font-black uppercase tracking-widest shadow-deep flex items-center justify-center space-x-4"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LayoutDashboard className="w-6 h-6" />
                        <span>Mon Dashboard</span>
                      </Link>

                    <button 
                      onClick={handleLogout}
                      className="w-full text-center py-4 text-red-500 font-black uppercase tracking-widest text-sm"
                    >
                      Déconnexion
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center py-4 text-primary font-black uppercase tracking-widest">Connexion</Link>
                    <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="block w-full bg-primary text-secondary text-center py-6 rounded-3xl text-xl font-black uppercase tracking-widest shadow-deep">S'inscrire</Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  )
}
