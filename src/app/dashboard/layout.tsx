'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
  import { 
    LayoutDashboard, Package, ArrowLeftRight, TrendingUp, 
    Settings, User, Bell, Search, LogOut, Menu, X, 
    ShieldAlert, ShieldCheck, BarChart3, Recycle, Leaf, UserCircle2,
    ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen,
    MessageSquare, Heart, FileText, Users, Layers, BookOpen, Mail, Terminal, Cpu,
    Wallet
    } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { Suspense } from 'react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-primary flex items-center justify-center"><Loader2 className="w-8 h-8 text-white animate-spin" /></div>}>
      <DashboardContent>{children}</DashboardContent>
    </Suspense>
  )
}

function Loader2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

function DashboardContent({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  const [profile, setProfile] = useState<Profile | null>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  
  const currentTab = searchParams.get('tab') || 'overview'

  useEffect(() => {
    // Load sidebar state from localStorage
    const saved = localStorage.getItem('sidebarCollapsed')
    if (saved !== null) {
      setSidebarCollapsed(saved === 'true')
    }
  }, [])

  const handleMarkAsRead = async (notifId: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', notifId)
    setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n))
  }

  const unreadCount = notifications.filter(n => !n.read).length
  const isAdminPage = pathname.startsWith('/dashboard/admin')

  useEffect(() => {

    if (!isMobile) {
      localStorage.setItem('sidebarCollapsed', String(sidebarCollapsed))
    }
  }, [sidebarCollapsed, isMobile])

    useEffect(() => {
      const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/login')
          return
        }

          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single()
          
            if (data) {
              setProfile(data as any)
              
              // Redirect admin to command center if they try to access the dashboard root
              if (data.role === 'admin' && pathname === '/dashboard') {
                router.push('/dashboard/admin')
              }
            } else if (error && (error.code === 'PGRST116' || error.message.includes('0 rows'))) {

          // Profile missing, try to create it from metadata
          const { data: newProfile } = await supabase.from('profiles').insert({
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || 'Utilisateur',
            company_name: user.user_metadata?.company_name || 'Entreprise',
            role: user.user_metadata?.role || 'buyer'
          }).select().single()
          
          if (newProfile) setProfile(newProfile as any)
          
          // Also init impact stats if missing
            await supabase.from('impact_stats').insert({ user_id: user.id }).select()
          }

          // Fetch notifications
          const { data: notifs } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(10)
          
          if (notifs) setNotifications(notifs)

          // Subscribe to notifications
          const channel = supabase
            .channel('realtime_notifications')
            .on('postgres_changes', { 
              event: 'INSERT', 
              schema: 'public', 
              table: 'notifications',
              filter: `user_id=eq.${user.id}`
            }, (payload) => {
              setNotifications(prev => [payload.new, ...prev])
              // Optional: Sound or Toast here
            })
            .subscribe()

          return () => {
            supabase.removeChannel(channel)
          }
      }

      checkUser()


    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth < 1024) setSidebarOpen(false)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

    const menuItems = [
    { name: 'Vue d\'ensemble', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Mon Portefeuille', href: '/dashboard/wallet', icon: Wallet },
    { name: 'Mon Profil', href: '/dashboard/profile', icon: UserCircle2 },
    { name: 'Messagerie', href: '/dashboard/messages', icon: MessageSquare },
    { name: 'Favoris', href: '/dashboard/favorites', icon: Heart },
    ...(profile?.role !== 'buyer' ? [{ name: 'Mes Annonces', href: '/dashboard/ads', icon: Package }] : []),
    { name: 'Demandes & Flux', href: '/dashboard/requests', icon: ArrowLeftRight },
    { name: 'Mon Impact', href: '/dashboard/impact', icon: Leaf },
  ]

    const adminMenuItems = [
      { name: 'Centre de Contrôle', href: '/dashboard/admin?tab=overview', icon: Cpu, tab: 'overview' },
      { name: 'Mon Profil', href: '/dashboard/profile', icon: UserCircle2 },
      { name: 'Utilisateurs', href: '/dashboard/admin?tab=users', icon: Users, tab: 'users' },
    { name: 'Vérifications', href: '/dashboard/admin?tab=verifications', icon: ShieldCheck, tab: 'verifications' },
    { name: 'Marché', href: '/dashboard/admin?tab=listings', icon: Package, tab: 'listings' },
    { name: 'Finances', href: '/dashboard/admin?tab=tx', icon: ArrowLeftRight, tab: 'tx' },
    { name: 'Inventaire', href: '/dashboard/admin?tab=categories', icon: Layers, tab: 'categories' },
    { name: 'Blog', href: '/dashboard/admin?tab=blogs', icon: BookOpen, tab: 'blogs' },
    { name: 'Marketing', href: '/dashboard/admin?tab=newsletter', icon: Mail, tab: 'newsletter' },
    { name: 'CMS', href: '/dashboard/admin?tab=cms', icon: FileText, tab: 'cms' },
    { name: 'Logs', href: '/dashboard/admin?tab=logs', icon: Terminal, tab: 'logs' },
  ]

  const navItems = profile?.role === 'admin' ? adminMenuItems : menuItems;

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
          {(sidebarOpen || !isMobile) && (
            <motion.aside 
              initial={isMobile ? { x: -300, opacity: 0 } : false}
              animate={{ 
                x: 0, 
                opacity: 1,
                width: isMobile ? 320 : (sidebarCollapsed ? 100 : 320)
              }}
              exit={isMobile ? { x: -300, opacity: 0 } : false}
              className={`fixed inset-y-0 left-0 z-50 bg-primary text-secondary p-8 flex flex-col justify-between transition-all duration-300 lg:relative ${isMobile ? 'shadow-deep' : ''}`}
            >
              <div className={`space-y-12 ${sidebarCollapsed && !isMobile ? 'items-center' : ''}`}>
                <div className="flex items-center justify-between">
                  <Link href="/" className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500 flex-shrink-0">
                      <span className="text-primary font-black text-xl">N</span>
                    </div>
                    {(!sidebarCollapsed || isMobile) && <span className="text-2xl font-black tracking-tighter uppercase whitespace-nowrap">NkapLoop</span>}
                  </Link>
                  {isMobile ? (
                    <button onClick={() => setSidebarOpen(false)}><X className="w-6 h-6" /></button>
                  ) : (
                    <button 
                      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors text-secondary/40 hover:text-secondary"
                      title={sidebarCollapsed ? "Agrandir le menu" : "Réduire le menu"}
                    >
                      {sidebarCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
                    </button>
                  )}
                </div>

                  <nav className="space-y-2">
                    {/* Main Navigation Items */}
                    {navItems.map((item) => {
                      const isActive = pathname === item.href.split('?')[0] && 
                        (!('tab' in item) || currentTab === item.tab || (item.tab === 'overview' && !currentTab));

                      return (
                        <Link 
                          key={item.name} 
                          href={item.href}
                          title={sidebarCollapsed && !isMobile ? item.name : ''}
                          className={`flex items-center space-x-4 px-6 py-4 rounded-2xl font-bold transition-all group ${isActive ? (profile?.role === 'admin' ? 'bg-accent text-white shadow-soft' : 'bg-secondary text-primary shadow-soft') : 'text-secondary/50 hover:bg-white/5 hover:text-secondary'} ${sidebarCollapsed && !isMobile ? 'justify-center px-0 w-12 mx-auto' : ''}`}
                        >
                          <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 flex-shrink-0 ${isActive ? (profile?.role === 'admin' ? 'text-white' : 'text-primary') : 'text-secondary/30'}`} />
                          {(!sidebarCollapsed || isMobile) && <span className="whitespace-nowrap">{item.name}</span>}
                        </Link>
                      );
                    })}
                  </nav>
              </div>

              <div className={`space-y-6 pt-12 border-t border-secondary/10 ${sidebarCollapsed && !isMobile ? 'items-center' : ''}`}>
                <button 
                  onClick={handleLogout}
                  title={sidebarCollapsed && !isMobile ? 'Déconnexion' : ''}
                  className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl font-bold text-secondary/50 hover:bg-red-500/10 hover:text-red-400 transition-all group ${sidebarCollapsed && !isMobile ? 'justify-center px-0 w-12 mx-auto' : ''}`}
                >
                  <LogOut className="w-5 h-5 text-secondary/20 group-hover:text-red-400 flex-shrink-0" />
                  {(!sidebarCollapsed || isMobile) && <span className="whitespace-nowrap">Déconnexion</span>}
                </button>
                
                  <div className={`flex items-center space-x-4 px-4 py-4 bg-white/5 rounded-2xl border border-white/5 ${sidebarCollapsed && !isMobile ? 'px-0 justify-center w-12 mx-auto border-none bg-transparent' : ''}`}>
                    <div className="w-12 h-12 bg-secondary/10 rounded-xl flex items-center justify-center border border-secondary/20 overflow-hidden flex-shrink-0 relative">
                      {profile?.logo_url ? <img src={profile.logo_url} alt="" className="w-full h-full object-cover" /> : <UserCircle2 className="w-8 h-8 text-secondary/40" />}
                      {profile?.is_verified && (
                        <div className={`absolute -top-1 -right-1 bg-accent text-white p-1 rounded-full border-2 border-primary ${sidebarCollapsed && !isMobile ? 'scale-75' : ''}`}>
                          <ShieldCheck className="w-2 h-2" />
                        </div>
                      )}
                    </div>
                  {(!sidebarCollapsed || isMobile) && (
                      <>
                        <div className="flex-grow overflow-hidden">
                          <div className="flex items-center space-x-2">
                            <p className="text-sm font-black truncate">{profile?.company_name || profile?.full_name || 'Utilisateur'}</p>
                            {profile?.is_verified && <ShieldCheck className="w-3 h-3 text-accent" />}
                          </div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-accent/60">{profile?.role}</p>
                        </div>
                        {profile?.role !== 'admin' && (
                          <Link href="/dashboard/profile">
                            <Settings className="w-4 h-4 text-secondary/20 hover:text-secondary cursor-pointer transition-colors flex-shrink-0" />
                          </Link>
                        )}
                      </>
                  )}
                </div>
              </div>
            </motion.aside>
          )}

      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-border py-4 px-8 flex items-center justify-between z-40">
          <div className="flex items-center space-x-6">
            {(!sidebarOpen || (sidebarCollapsed && !isMobile)) && (
              <button 
                onClick={() => isMobile ? setSidebarOpen(true) : setSidebarCollapsed(false)}
                className="p-3 bg-primary/5 rounded-xl text-primary hover:bg-primary/10 transition-colors"
                title={sidebarCollapsed ? "Agrandir le menu" : "Ouvrir le menu"}
              >
                <Menu className="w-6 h-6" />
              </button>
            )}
            <div className="hidden md:flex items-center bg-[#f8f9fa] border border-border px-5 py-2.5 rounded-2xl w-96 group focus-within:border-primary transition-all">
              <Search className="w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input type="text" placeholder="Rechercher..." className="bg-transparent border-none focus:outline-none px-4 text-sm w-full font-medium" />
            </div>
          </div>

            <div className="flex items-center space-x-6">
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-3 rounded-xl transition-colors ${showNotifications ? 'bg-primary text-white' : 'bg-primary/5 text-primary hover:bg-primary/10'}`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-5 h-5 bg-accent text-white text-[10px] font-black rounded-full border-2 border-white flex items-center justify-center -translate-y-1 translate-x-1 animate-bounce">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-4 w-96 bg-white rounded-[2.5rem] shadow-deep border border-border z-[100] overflow-hidden"
                    >
                      <div className="p-8 border-b border-border flex items-center justify-between">
                        <h3 className="text-xl font-black text-primary uppercase tracking-tighter">Notifications</h3>
                        <span className="text-[10px] font-black uppercase tracking-widest text-accent bg-accent/10 px-3 py-1 rounded-full">{unreadCount} Nouvelles</span>
                      </div>
                      <div className="max-h-[500px] overflow-y-auto no-scrollbar">
                        {notifications.length > 0 ? (
                          notifications.map((notif) => (
                            <div 
                              key={notif.id} 
                              onClick={() => {
                                handleMarkAsRead(notif.id)
                                if (notif.link) router.push(notif.link)
                                setShowNotifications(false)
                              }}
                                className={`p-6 border-b border-border last:border-0 hover:bg-gray-50 transition-all cursor-pointer group flex items-start space-x-4 ${!notif.read ? 'bg-primary/5' : ''}`}
                              >
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                                  notif.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
                                  notif.type === 'warning' ? 'bg-amber-50 text-amber-600' :
                                  notif.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-primary/10 text-primary'
                                }`}>
                                  <Bell className="w-5 h-5" />
                                </div>
                                <div className="flex-grow space-y-1">
                                  <p className={`text-sm font-black text-primary uppercase tracking-tight ${!notif.read ? 'opacity-100' : 'opacity-60'}`}>{notif.title}</p>
                                  <p className="text-xs text-foreground/50 font-medium leading-relaxed">{notif.message}</p>
                                  <p className="text-[9px] font-bold text-foreground/30 uppercase tracking-widest mt-2">{new Date(notif.created_at).toLocaleString()}</p>
                                </div>
                                {!notif.read && <div className="w-2 h-2 bg-accent rounded-full mt-2"></div>}

                            </div>
                          ))
                        ) : (
                          <div className="p-16 text-center space-y-4">
                            <div className="w-16 h-16 bg-primary/5 rounded-[2rem] flex items-center justify-center mx-auto">
                              <Bell className="w-8 h-8 text-primary/10" />
                            </div>
                            <p className="text-sm font-bold text-primary/40 uppercase tracking-widest">Aucune notification</p>
                          </div>
                        )}
                      </div>
                      <div className="p-6 bg-gray-50 border-t border-border text-center">
                        <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:text-accent transition-colors">Tout marquer comme lu</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="w-px h-8 bg-border"></div>

            <div className="flex items-center space-x-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black text-primary uppercase tracking-tighter leading-none">{profile?.company_name || 'NkapLoop User'}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-accent mt-1">{profile?.city || 'Afrique'}</p>
              </div>
              <div className="w-12 h-12 bg-primary text-secondary rounded-2xl flex items-center justify-center font-black shadow-soft border-2 border-white overflow-hidden">
                {profile?.logo_url ? <img src={profile.logo_url} alt="" className="w-full h-full object-cover" /> : <User className="w-6 h-6" />}
              </div>
            </div>
          </div>
        </header>

        {/* Page Area */}
        <div className="flex-grow overflow-y-auto p-8 lg:p-12">
          <div className="container mx-auto max-w-7xl">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}
