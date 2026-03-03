'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion } from 'framer-motion'
import { Bell, CheckCircle2, AlertCircle, Info, ExternalLink, Trash2, MailOpen, Loader2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import Link from 'next/link'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchNotifications() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (data) setNotifications(data)
      setLoading(false)
    }

    fetchNotifications()
  }, [])

  const deleteNotification = async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id)
    
    if (!error) {
      setNotifications(notifications.filter(n => n.id !== id))
    }
  }

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
    
    setNotifications(notifications.map(n => ({ ...n, read: true })))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-8 h-8 text-emerald-500" />
      case 'error': return <AlertCircle className="w-8 h-8 text-red-500" />
      case 'warning': return <AlertCircle className="w-8 h-8 text-amber-500" />
      default: return <Info className="w-8 h-8 text-primary" />
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Synchronisation des alertes...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Mon <span className="text-accent italic">Historique</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Retrouvez toutes vos alertes et notifications</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={markAllRead}
            className="text-xs font-black uppercase tracking-widest text-accent hover:text-primary transition-colors flex items-center gap-2"
          >
            <MailOpen className="w-4 h-4" />
            <span>Tout marquer lu</span>
          </button>
        )}
      </section>

      <div className="space-y-6">
        {notifications.length > 0 ? (
          notifications.map((notif, i) => (
            <motion.div 
              key={notif.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-white border-2 rounded-[3rem] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center gap-8 group transition-all ${!notif.read ? 'border-primary/20 bg-primary/5 shadow-soft' : 'border-border/50 hover:border-primary/20'}`}
            >
              <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center flex-shrink-0 shadow-inner ${
                notif.type === 'success' ? 'bg-emerald-50' : 
                notif.type === 'error' ? 'bg-red-50' : 
                'bg-primary/5'
              }`}>
                {getIcon(notif.type)}
              </div>
              
              <div className="flex-grow space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className={`text-xl font-black uppercase tracking-tighter ${!notif.read ? 'text-primary' : 'text-primary/60'}`}>
                    {notif.title}
                  </h3>
                  <span className="text-[10px] font-black text-foreground/30 uppercase tracking-widest">
                    {formatDistanceToNow(new Date(notif.created_at), { addSuffix: true, locale: fr })}
                  </span>
                </div>
                <p className={`text-base leading-relaxed ${!notif.read ? 'text-primary/80 font-bold' : 'text-foreground/40 font-medium'}`}>
                  {notif.message}
                </p>
                <div className="flex items-center gap-6 pt-2">
                  {notif.link && (
                    <Link 
                      href={notif.link}
                      className="inline-flex items-center space-x-2 text-xs font-black text-accent hover:text-primary transition-colors uppercase tracking-widest"
                    >
                      <span>Consulter</span>
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  )}
                  <button 
                    onClick={() => deleteNotification(notif.id)}
                    className="text-xs font-black text-foreground/20 hover:text-red-500 transition-colors uppercase tracking-widest flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="bg-white border-4 border-dashed border-border/50 rounded-[5rem] p-32 text-center space-y-10">
            <div className="w-32 h-32 bg-primary/5 rounded-[3rem] flex items-center justify-center mx-auto opacity-20">
              <Bell className="w-16 h-16" />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-primary uppercase tracking-tighter">Silence Total</h2>
              <p className="text-xl text-foreground/30 font-bold uppercase tracking-widest text-xs">
                Vous n'avez aucune notification pour le moment.
              </p>
            </div>
            <Link href="/marketplace" className="btn-primary inline-flex px-12 py-6 rounded-3xl">
              Explorer les opportunités
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
