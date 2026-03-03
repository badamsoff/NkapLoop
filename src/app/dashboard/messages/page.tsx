'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageSquare, Search, Filter, MoreVertical, 
  Check, CheckCheck, Clock, User, ArrowRight,
  Loader2, MailOpen, AlertCircle
} from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function MessagesPage() {
  const [conversations, setConversations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    async function fetchConversations() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setCurrentUser(user)

        const { data, error } = await supabase
        .from('conversations')
        .select(`
          *,
          buyer:buyer_id (id, full_name, company_name, logo_url),
          seller:seller_id (id, full_name, company_name, logo_url),
          listing:listing_id (id, title, images),
          messages (content, created_at, sender_id, read)
        `)
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order('updated_at', { ascending: false })

      if (data) {
        // Process to get the other user and last message
        const processed = data.map((conv: any) => {
          const otherUser = conv.buyer_id === user.id ? conv.seller : conv.buyer
          const lastMsg = conv.messages?.sort((a: any, b: any) => 
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          )[0]
          const unreadCount = conv.messages?.filter((m: any) => m.sender_id !== user.id && !m.read).length || 0
          
          return {
            ...conv,
            otherUser,
            lastMsg,
            unreadCount
          }
        })
        setConversations(processed)
      }

      setLoading(false)
    }

    fetchConversations()

    // Real-time subscription
    const channel = supabase
      .channel('messages-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        fetchConversations()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
        fetchConversations()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const filteredConversations = conversations.filter(conv => 
    conv.otherUser?.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.otherUser?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.listing?.title?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest text-xs">Chargement de vos discussions...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Ma <span className="text-accent italic">Messagerie</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Échangez avec vos partenaires d'affaires</p>
        </div>
      </section>

      <div className="bg-white rounded-[3.5rem] border border-border/50 shadow-soft overflow-hidden flex flex-col md:flex-row h-[700px]">
        {/* Conversations Sidebar */}
        <div className="w-full md:w-96 border-r border-border/50 flex flex-col bg-slate-50/30">
          <div className="p-8 space-y-6 border-b border-border/50 bg-white">
            <div className="relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/20 group-focus-within:text-accent transition-colors" />
              <input 
                type="text" 
                placeholder="Rechercher..."
                className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[1.5rem] pl-16 pr-6 py-4 text-sm font-bold transition-all outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-2">
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conv) => (
                <Link 
                  key={conv.id} 
                  href={`/dashboard/messages/${conv.id}`}
                  className="block group"
                >
                  <motion.div 
                    whileHover={{ x: 4 }}
                    className={`p-6 rounded-[2rem] transition-all flex items-center space-x-4 border-2 ${conv.unreadCount > 0 ? 'bg-white border-primary/10 shadow-soft' : 'border-transparent hover:bg-white hover:border-border/50'}`}
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center border border-border/50 overflow-hidden shadow-inner">
                        {conv.otherUser?.logo_url ? (
                          <img src={conv.otherUser.logo_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-8 h-8 text-primary/20" />
                        )}
                      </div>
                      {conv.unreadCount > 0 && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-accent text-white rounded-full flex items-center justify-center text-[10px] font-black border-4 border-white">
                          {conv.unreadCount}
                        </div>
                      )}
                    </div>

                    <div className="flex-grow min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-black text-primary truncate uppercase tracking-tighter text-sm">
                          {conv.otherUser?.company_name || conv.otherUser?.full_name || 'Partenaire'}
                        </h4>
                        <span className="text-[9px] font-bold text-foreground/30 uppercase">
                          {conv.lastMsg ? formatDistanceToNow(new Date(conv.lastMsg.created_at), { addSuffix: true, locale: fr }).replace('environ ', '') : ''}
                        </span>
                      </div>
                      <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'font-bold text-primary' : 'font-medium text-foreground/40'}`}>
                        {conv.lastMsg?.sender_id === currentUser?.id ? 'Vous: ' : ''}
                        {conv.lastMsg?.content || 'Début de la discussion'}
                      </p>
                      {conv.listing && (
                        <div className="pt-2 flex items-center space-x-2">
                          <div className="w-2 h-2 bg-accent rounded-full" />
                          <p className="text-[9px] font-black uppercase tracking-widest text-accent truncate">{conv.listing.title}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </Link>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-6 opacity-20 p-12 text-center">
                <MailOpen className="w-20 h-20" />
                <p className="text-sm font-black uppercase tracking-widest">Aucune discussion trouvée</p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Placeholder (Desktop) */}
        <div className="hidden md:flex flex-grow flex-col items-center justify-center bg-white p-20 space-y-8">
          <div className="w-32 h-32 bg-primary/5 rounded-[3rem] flex items-center justify-center text-primary/20">
            <MessageSquare className="w-16 h-16" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Votre messagerie sécurisée</h3>
            <p className="text-foreground/40 font-bold max-w-sm mx-auto uppercase tracking-widest text-[10px] leading-relaxed">
              Sélectionnez une conversation pour voir vos messages et négocier vos offres.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
