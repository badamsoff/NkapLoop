'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Bell, Loader2, CheckCircle2, AlertCircle, Info, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

    useEffect(() => {
      async function fetchNotifications() {
        const { data } = await supabase.auth.getUser()
        const user = data?.user
        if (!user) {
          setLoading(false)
          return
        }

        const { data: notificationsData, error } = await supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(10)

        if (notificationsData) {
          setNotifications(notificationsData)
          setUnreadCount(notificationsData.filter(n => !n.read).length)
        }
        setLoading(false)
      }

      fetchNotifications()

      // Real-time subscription
      let channel: any;
      
      supabase.auth.getUser().then(({ data }) => {
        const user = data?.user
        if (!user) return;
        
        channel = supabase
          .channel('notifications-db-changes')
          .on('postgres_changes', { 
            event: 'INSERT', 
            schema: 'public', 
            table: 'notifications',
            filter: `user_id=eq.${user.id}`
          }, () => {
            fetchNotifications()
          })
          .subscribe()
      })

      return () => {
        if (channel) {
          supabase.removeChannel(channel)
        }
      }
    }, [])

    const markAsRead = async (id: string) => {
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
      
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
      setUnreadCount(prev => Math.max(0, prev - 1))
    }

    const markAllAsRead = async () => {
      const { data } = await supabase.auth.getUser()
      const user = data?.user
      if (!user) return

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
      .eq('read', false)
    
    setNotifications(notifications.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />
      case 'error': return <AlertCircle className="w-5 h-5 text-red-500" />
      case 'warning': return <AlertCircle className="w-5 h-5 text-amber-500" />
      default: return <Info className="w-5 h-5 text-primary" />
    }
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-primary/5 text-primary rounded-2xl hover:bg-primary hover:text-white transition-all shadow-soft"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-white text-[10px] font-black rounded-full flex items-center justify-center border-4 border-white">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-40"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute right-0 mt-4 w-96 bg-white rounded-[2.5rem] shadow-deep border border-border overflow-hidden z-50"
            >
              <div className="p-6 border-b border-border flex items-center justify-between bg-primary/5">
                <h3 className="text-sm font-black text-primary uppercase tracking-widest">Notifications</h3>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-black text-accent uppercase tracking-widest hover:text-primary transition-colors"
                  >
                    Tout marquer lu
                  </button>
                )}
              </div>

              <div className="max-h-[400px] overflow-y-auto divide-y divide-border">
                {loading ? (
                  <div className="p-12 flex flex-col items-center justify-center space-y-4 opacity-40">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Synchronisation...</p>
                  </div>
                ) : notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      className={`p-6 hover:bg-primary/5 transition-colors group relative ${!notif.read ? 'bg-accent/5' : ''}`}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="mt-1">
                          {getIcon(notif.type)}
                        </div>
                        <div className="flex-grow space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-xs font-black uppercase tracking-tighter ${!notif.read ? 'text-primary' : 'text-primary/60'}`}>
                              {notif.title}
                            </h4>
                            <span className="text-[9px] font-bold text-foreground/30 uppercase">
                              {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: fr })}
                            </span>
                          </div>
                          <p className={`text-[11px] leading-relaxed ${!notif.read ? 'text-primary/80 font-bold' : 'text-foreground/40 font-medium'}`}>
                            {notif.message}
                          </p>
                          {notif.link && (
                            <Link 
                              href={notif.link}
                              onClick={() => {
                                markAsRead(notif.id)
                                setIsOpen(false)
                              }}
                              className="inline-flex items-center space-x-2 mt-2 text-[10px] font-black text-accent hover:text-primary transition-colors uppercase tracking-widest"
                            >
                              <span>Voir les détails</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </div>
                        {!notif.read && (
                          <button 
                            onClick={() => markAsRead(notif.id)}
                            className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"
                            title="Marquer comme lu"
                          />
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center space-y-4 opacity-20">
                    <Bell className="w-12 h-12 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest leading-relaxed">
                      Aucune notification <br /> pour le moment.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-border bg-primary/5">
                <Link 
                  href="/dashboard/notifications" 
                  onClick={() => setIsOpen(false)}
                  className="w-full py-3 rounded-2xl flex items-center justify-center space-x-2 text-[10px] font-black text-primary/40 hover:text-primary hover:bg-white transition-all uppercase tracking-widest"
                >
                  <span>Voir tout l'historique</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
