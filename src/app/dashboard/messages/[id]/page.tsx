'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { 
  Send, MoreVertical, ArrowLeft, Loader2, User,
  MapPin, ShieldCheck, Clock, Check, CheckCheck,
  Package, Info, MessageSquare, AlertCircle
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function ChatPage() {
  const params = useParams()
  const id = params?.id as string
  const [conversation, setConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const router = useRouter()
  const supabase = createClient()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    async function fetchChat() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setCurrentUser(user)

        const { data: conv, error: convError } = await supabase
          .from('conversations')
          .select(`
            *,
            buyer:buyer_id (id, full_name, company_name, logo_url, is_verified, rating, city),
            seller:seller_id (id, full_name, company_name, logo_url, is_verified, rating, city),
            listing:listing_id (id, title, images, price, quantity, unit)
          `)
          .eq('id', id)
          .single()

        if (conv) {
          setConversation(conv)
          const otherUser = conv.buyer_id === user.id ? conv.seller : conv.buyer
          setConversation({ ...conv, otherUser })

          const { data: msgs, error: msgsError } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', id)
            .order('created_at', { ascending: true })

          if (msgs) {
            setMessages(msgs)
            // Mark as read
            await supabase
              .from('messages')
              .update({ read: true })
              .eq('conversation_id', id)
              .neq('sender_id', user.id)
              .eq('read', false)
          }
        }

      setLoading(false)
      setTimeout(scrollToBottom, 100)
    }

    fetchChat()

    // Real-time subscription
    const channel = supabase
      .channel(`chat-${id}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages',
        filter: `conversation_id=eq.${id}`
      }, (payload) => {
        setMessages(prev => [...prev, payload.new])
        setTimeout(scrollToBottom, 100)
        
        // Mark as read if not sender
        if (payload.new.sender_id !== currentUser?.id) {
           supabase
            .from('messages')
            .update({ read: true })
            .eq('id', payload.new.id)
            .select()
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [id, currentUser?.id])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentUser || !conversation || sending) return

    setSending(true)
    const msg = newMessage.trim()
    setNewMessage('')

    const { error } = await supabase
      .from('messages')
      .insert({
        conversation_id: id,
        sender_id: currentUser.id,
        content: msg
      })

    if (!error) {
      await supabase
        .from('conversations')
        .update({ 
          last_message: msg,
          updated_at: new Date().toISOString() 
        })
        .eq('id', id)
      
      // Notify the other user
      const otherUser = conversation.buyer_id === currentUser.id ? conversation.seller : conversation.buyer;
      await supabase.from('notifications').insert({
        user_id: otherUser.id,
        title: 'Nouveau message',
        message: `Vous avez reçu un message de ${currentUser.user_metadata?.company_name || currentUser.user_metadata?.full_name || 'un utilisateur'}`,
        link: `/dashboard/messages/${id}`,
        type: 'info'
      })
    } else {
      alert(error.message)
    }
    setSending(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest text-xs">Ouverture du canal sécurisé...</p>
      </div>
    )
  }

  if (!conversation) return null

  return (
    <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-180px)] space-y-8 pb-12">
      {/* Chat Header */}
      <div className="bg-white p-8 rounded-[3rem] border border-border/50 shadow-soft flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <Link href="/dashboard/messages" className="p-4 bg-[#f8f9fa] rounded-2xl text-primary hover:bg-primary hover:text-white transition-all">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center space-x-4">
             <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center border border-border/50 overflow-hidden shadow-inner">
                {conversation.otherUser?.logo_url ? (
                  <img src={conversation.otherUser.logo_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-primary/20" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-black text-primary uppercase tracking-tighter leading-none">
                    {conversation.otherUser?.company_name || conversation.otherUser?.full_name || 'Partenaire'}
                  </h2>
                  {conversation.otherUser?.is_verified && <ShieldCheck className="w-4 h-4 text-accent" />}
                </div>
                <div className="flex items-center space-x-3 text-[10px] font-black uppercase tracking-widest text-foreground/30">
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3 h-3" />
                    <span>{conversation.otherUser?.city || 'Localisation inconnue'}</span>
                  </div>
                  <div className="w-1 h-1 bg-border rounded-full" />
                  <div className="flex items-center space-x-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                    <span>En ligne</span>
                  </div>
                </div>
              </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
           {conversation.listing && (
              <Link 
                href={`/marketplace/${conversation.listing.id}`}
                className="hidden lg:flex items-center space-x-4 bg-primary/5 p-4 rounded-3xl border border-primary/10 hover:border-accent transition-all group"
              >
                <div className="w-12 h-12 bg-white rounded-xl overflow-hidden shadow-soft">
                  <img src={conversation.listing.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="space-y-0.5 max-w-[200px]">
                   <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 truncate">{conversation.listing.title}</p>
                   <p className="text-sm font-black text-primary">{conversation.listing.price ? `${conversation.listing.price.toLocaleString()} FCFA` : 'Prix à discuter'}</p>
                </div>
              </Link>
           )}
           <button className="p-4 bg-[#f8f9fa] rounded-2xl text-primary/40 hover:text-primary transition-all">
             <MoreVertical className="w-6 h-6" />
           </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col md:flex-row gap-8 min-h-0">
        {/* Messages Container */}
        <div className="flex-grow flex flex-col bg-white rounded-[4rem] border border-border/50 shadow-soft overflow-hidden">
          <div className="flex-grow overflow-y-auto p-12 space-y-10 scrollbar-hide">
            {messages.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center space-y-8 opacity-20 py-20">
                 <div className="w-24 h-24 bg-primary/5 rounded-[3rem] flex items-center justify-center">
                    <MessageSquare className="w-12 h-12" />
                 </div>
                 <div className="text-center space-y-2">
                    <p className="text-sm font-black uppercase tracking-widest">Aucun message pour le moment</p>
                    <p className="text-xs font-bold uppercase tracking-widest">Lancez la discussion pour finaliser l'offre.</p>
                 </div>
               </div>
            ) : (
              messages.map((msg, i) => {
                const isMine = msg.sender_id === currentUser.id
                const showAvatar = i === 0 || messages[i-1].sender_id !== msg.sender_id
                
                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex max-w-[80%] ${isMine ? 'flex-row-reverse' : 'flex-row'} items-end gap-4`}>
                      {!isMine && showAvatar && (
                        <div className="w-10 h-10 rounded-xl bg-primary/5 flex-shrink-0 border border-border/50 flex items-center justify-center shadow-inner overflow-hidden">
                           {conversation.otherUser?.logo_url ? (
                              <img src={conversation.otherUser.logo_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <User className="w-5 h-5 text-primary/20" />
                            )}
                        </div>
                      )}
                      {!isMine && !showAvatar && <div className="w-10" />}

                      <div className="space-y-2">
                        <div className={`p-6 rounded-[2rem] text-sm font-bold leading-relaxed shadow-soft ${
                          isMine 
                            ? 'bg-primary text-white rounded-br-lg' 
                            : 'bg-[#f8f9fa] text-primary border border-border/50 rounded-bl-lg'
                        }`}>
                          {msg.content}
                        </div>
                        <div className={`flex items-center space-x-2 text-[9px] font-black uppercase tracking-widest ${isMine ? 'justify-end text-foreground/30' : 'text-foreground/30'}`}>
                           <span>{formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: fr })}</span>
                             {isMine && (
                               msg.read ? <CheckCheck className="w-3 h-3 text-accent" /> : <Check className="w-3 h-3" />
                             )}

                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSendMessage} className="p-8 border-t border-border/50 bg-[#f8f9fa]/50 backdrop-blur-xl">
             <div className="relative group">
               <input 
                 type="text" 
                 placeholder="Écrivez votre message..."
                 className="w-full bg-white border-2 border-transparent focus:border-primary rounded-[2.5rem] pl-10 pr-24 py-6 text-base font-bold transition-all outline-none shadow-soft"
                 value={newMessage}
                 onChange={(e) => setNewMessage(e.target.value)}
                 disabled={sending}
               />
               <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-3">
                  <button 
                    type="submit" 
                    disabled={!newMessage.trim() || sending}
                    className="p-4 bg-primary text-white rounded-[2rem] shadow-deep hover:bg-accent hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {sending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
                  </button>
               </div>
             </div>
          </form>
        </div>

        {/* Sidebar Info (Desktop) */}
        <aside className="hidden lg:flex flex-col w-96 space-y-8">
           <div className="bg-white p-10 rounded-[3.5rem] border border-border/50 shadow-soft space-y-8 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] -z-0">
                <Info className="w-24 h-24" />
              </div>
              
              <div className="space-y-4 relative z-10">
                 <h4 className="text-lg font-black text-primary uppercase tracking-tighter">Conseils de sécurité</h4>
                 <p className="text-xs font-bold text-foreground/40 leading-relaxed uppercase tracking-widest italic">
                    Pour votre sécurité, effectuez vos transactions et échanges exclusivement via NkapLoop.
                 </p>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-8 border-t border-border/50 relative z-10">
                 {[
                   { icon: <ShieldCheck className="w-4 h-4" />, text: "Profil vérifié" },
                   { icon: <Package className="w-4 h-4" />, text: "Garantie matériel" },
                   { icon: <Clock className="w-4 h-4" />, text: "Réponse rapide" }
                 ].map((item, i) => (
                   <div key={i} className="flex items-center justify-center space-x-3 text-[10px] font-black uppercase tracking-widest text-primary/60 bg-primary/5 p-4 rounded-2xl">
                      {item.icon}
                      <span>{item.text}</span>
                   </div>
                 ))}
              </div>
           </div>

           {conversation.listing && (
              <div className="bg-primary text-white p-10 rounded-[3.5rem] shadow-deep space-y-8">
                 <h4 className="text-lg font-black uppercase tracking-tighter">Détails de l'offre</h4>
                 <div className="space-y-6">
                    <div className="aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10">
                       <img src={conversation.listing.images[0]} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="space-y-4">
                       <h5 className="text-xl font-black leading-tight truncate">{conversation.listing.title}</h5>
                       <div className="flex items-center justify-between pt-4 border-t border-white/10">
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Quantité</p>
                          <p className="text-sm font-black">{conversation.listing.quantity} {conversation.listing.unit}</p>
                       </div>
                       <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Total Estimé</p>
                          <p className="text-2xl font-black text-accent">{conversation.listing.price ? `${conversation.listing.price.toLocaleString()} FCFA` : 'N/A'}</p>
                       </div>
                    </div>
                    <Link 
                      href={`/marketplace/${conversation.listing.id}`}
                      className="block w-full py-5 bg-white text-primary rounded-[1.5rem] text-center text-xs font-black uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-soft"
                    >
                      Voir l'annonce
                    </Link>
                 </div>
              </div>
           )}
        </aside>
      </div>
    </div>
  )
}
