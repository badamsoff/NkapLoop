'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Transaction, Listing, Profile } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeftRight, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Package, 
  User, 
  MapPin, 
  Phone,
  MessageCircle,
  Loader2,
  AlertCircle,
  ChevronRight,
  ShieldCheck
} from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function RequestsPage() {
    const [requests, setRequests] = useState<Transaction[]>([])
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState<string | null>(null)
    const [user, setUser] = useState<any>(null)
    const [userRole, setUserRole] = useState<string | null>(null)
  
    const supabase = createClient()
  
    useEffect(() => {
      async function fetchRequests() {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
  
            if (user) {
              const [
                { data, error },
                { data: profileData }
              ] = await Promise.all([
                supabase
                  .from('transactions')
                  .select(`
                    *,
                    listings (*),
                    buyer:profiles!buyer_id (*),
                    seller:profiles!seller_id (*)
                  `)
                  .or(`seller_id.eq.${user.id},buyer_id.eq.${user.id}`)
                  .order('created_at', { ascending: false }),
                supabase.from('profiles').select('role').eq('id', user.id).single()
              ])
              
              if (data) setRequests(data as any)
              if (profileData) setUserRole(profileData.role)
            }
  
        setLoading(false)
      }
  
      fetchRequests()
    }, [])

  const handleAction = async (requestId: string, status: 'accepted' | 'rejected') => {
    setActionLoading(requestId)
    
    const { error } = await supabase
      .from('transactions')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', requestId)
    
    if (!error) {
      setRequests(requests.filter(r => r.id !== requestId))
      
      // If accepted, we might want to update listing status or notify buyer
      // For MVP, we just remove from the list
    } else {
      alert('Erreur lors de la mise à jour. Veuillez réessayer.')
    }
    setActionLoading(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Récupération des demandes...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-24">
      {/* Header */}
      <section className="space-y-6">
        <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
          Demandes <span className="text-accent italic">{userRole === 'buyer' ? 'Envoyées' : 'Reçues'}</span>
        </h1>
        <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">
          {userRole === 'buyer' ? 'Gérez vos demandes d\'achat et de collecte en cours.' : 'Gérez les offres d\'achat et de collecte en attente.'}
        </p>
      </section>

        {requests.length > 0 ? (
          <div className="grid grid-cols-1 gap-8">
            {requests.map((request) => {
                const isSeller = request.seller_id === user?.id
                const otherParty = isSeller ? (request as any).buyer : (request as any).seller
                
                return (
                  <motion.div 
                    key={request.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white border-2 border-border/50 rounded-[3.5rem] p-10 md:p-12 shadow-soft hover:shadow-deep transition-all group overflow-hidden relative"
                  >
                    <div className="absolute top-0 right-0 p-12 opacity-[0.02] -z-0">
                      <ArrowLeftRight className="w-64 h-64 text-primary" />
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 items-center">
                      {/* Product Info */}
                      <div className="lg:col-span-4 space-y-6 border-r border-border/50 pr-8">
                         <div className="flex items-center space-x-4">
                            <div className="w-20 h-20 bg-primary/5 rounded-3xl flex items-center justify-center border border-primary/10">
                              {request.listings?.images?.[0] ? (
                                <img src={request.listings.images[0]} alt="" className="w-full h-full object-cover rounded-3xl" />
                              ) : (
                                <Package className="w-8 h-8 text-primary/40" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <h3 className="text-xl font-black text-primary line-clamp-2 leading-tight uppercase tracking-tighter group-hover:text-accent transition-colors">{request.listings?.title}</h3>
                              <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                  request.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                  request.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                                  'bg-red-100 text-red-700'
                                }`}>
                                  {request.status}
                                </span>
                                <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 flex items-center space-x-2">
                                   <Clock className="w-3 h-3" />
                                   <span>{formatDistanceToNow(new Date(request.created_at), { addSuffix: true, locale: fr })}</span>
                                </p>
                              </div>
                            </div>
                         </div>
                         <div className="bg-primary/5 p-6 rounded-2xl space-y-3">
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-bold text-primary/40 uppercase tracking-widest text-[10px]">Valeur Offre</span>
                              <span className="font-black text-primary text-lg">{request.price?.toLocaleString() || '---'} FCFA</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-bold text-primary/40 uppercase tracking-widest text-[10px]">Quantité</span>
                              <span className="font-black text-primary">{request.quantity} {request.listings?.unit}</span>
                            </div>
                         </div>
                      </div>
  
                      {/* Participant Info */}
                      <div className="lg:col-span-4 space-y-6 px-4">
                        <div className="flex items-center space-x-5">
                          <div className="w-16 h-16 bg-accent text-white rounded-2xl flex items-center justify-center font-black text-2xl shadow-soft">
                            {(otherParty?.company_name?.[0] || otherParty?.full_name?.[0] || '?')}
                          </div>
                          <div className="space-y-1">
                             <div className="flex items-center space-x-2">
                              <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">{isSeller ? 'Acheteur' : 'Vendeur'}</p>
                             </div>
                             <h4 className="text-xl font-black text-primary">{otherParty?.company_name || otherParty?.full_name || 'Utilisateur'}</h4>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                          {otherParty?.phone && (
                            <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center space-x-2 border border-emerald-100">
                              <Phone className="w-3 h-3" />
                              <span>{otherParty.phone}</span>
                            </div>
                          )}
                          <Link 
                            href="/dashboard/messages"
                            className="text-[10px] font-black uppercase tracking-widest text-primary/40 hover:text-accent transition-colors flex items-center space-x-2"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Discuter</span>
                          </Link>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="lg:col-span-4 flex items-center justify-center lg:justify-end gap-6">
                        {isSeller && request.status === 'pending' ? (
                          <>
                            <button 
                              onClick={() => handleAction(request.id, 'rejected')}
                              disabled={actionLoading === request.id}
                              className="p-6 bg-red-50 text-red-500 rounded-3xl hover:bg-red-500 hover:text-white transition-all shadow-soft active:scale-95 disabled:opacity-50"
                            >
                              <XCircle className="w-8 h-8" />
                            </button>
                            <button 
                              onClick={() => handleAction(request.id, 'accepted')}
                              disabled={actionLoading === request.id}
                              className="flex-grow lg:flex-grow-0 px-12 py-6 bg-accent text-white rounded-3xl font-black uppercase tracking-widest shadow-deep hover:bg-primary transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-4"
                            >
                              {actionLoading === request.id ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle2 className="w-6 h-6" />
                                  <span>Accepter</span>
                                </>
                              )}
                            </button>
                          </>
                        ) : request.status === 'accepted' ? (
                          <div className="flex flex-col items-center lg:items-end gap-4">
                            <div className="flex items-center space-x-3 text-emerald-600">
                              <CheckCircle2 className="w-6 h-6" />
                              <span className="text-sm font-black uppercase tracking-widest">Transaction Acceptée</span>
                            </div>
                            {!isSeller && (
                              <Link 
                                href={`/profile/${request.seller_id}`}
                                className="px-8 py-3 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-soft hover:bg-accent transition-all"
                              >
                                Laisser un avis
                              </Link>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm font-black uppercase tracking-widest text-foreground/20 italic">
                            {request.status === 'rejected' ? 'Refusée' : 'Terminée'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Note / Details */}
                    {request.notes && (
                      <div className="mt-10 pt-8 border-t border-border/50 flex items-start space-x-4 text-foreground/50">
                        <AlertCircle className="w-5 h-5 mt-1 shrink-0" />
                        <p className="text-lg font-medium italic">"{request.notes}"</p>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
      ) : (
        <div className="bg-primary/5 border-2 border-dashed border-primary/10 rounded-[4.5rem] p-32 text-center space-y-8 shadow-inner">
          <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-soft border border-primary/5">
            <ArrowLeftRight className="w-12 h-12 text-primary opacity-20" />
          </div>
          <div className="space-y-4">
            <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">
              {userRole === 'buyer' ? 'Aucune demande envoyée' : 'Aucune demande en attente'}
            </h3>
            <p className="text-xl text-foreground/40 font-medium max-w-lg mx-auto">
              {userRole === 'buyer' 
                ? 'Explorez la marketplace pour trouver des ressources et envoyer vos premières demandes.'
                : 'Vos offres apparaîtront ici dès que les acheteurs commenceront à s\'intéresser à vos annonces.'
              }
            </p>
          </div>
          <div className="pt-8">
             <Link href={userRole === 'buyer' ? '/marketplace' : '/dashboard/ads'} className="btn-secondary px-10 py-5 rounded-2xl shadow-soft">
               {userRole === 'buyer' ? 'Explorer la Marketplace' : 'Gérer mes annonces'}
             </Link>
          </div>
        </div>
      )}
    </div>
  )
}

