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
  ShieldCheck,
  TrendingUp,
  Landmark,
  Eye,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import ReviewModal from '@/components/dashboard/ReviewModal'

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null)
  const [paymentStep, setPaymentStep] = useState<'method' | 'processing' | 'success'>('method')
  
  const [showReviewModal, setShowReviewModal] = useState<any | null>(null)
  const [reviewedTxIds, setReviewedTxIds] = useState<string[]>([])
  
  const supabase = createClient()

  const handleFinalize = async (txId: string) => {
    setShowPaymentModal(txId)
    setPaymentStep('method')
  }

    const processPayment = async (txId: string) => {
      setPaymentStep('processing')
      
      const tx = transactions.find(t => t.id === txId)
      if (!tx) return

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      const { error } = await supabase
        .from('transactions')
        .update({ status: 'finalized', updated_at: new Date().toISOString() })
        .eq('id', txId)

      if (!error) {
        // Update listing status if applicable
        if (tx.listing_id) {
          await supabase
            .from('listings')
            .update({ status: 'sold' })
            .eq('id', tx.listing_id)
        }

        // Send notification to seller
        await supabase.from('notifications').insert({
          user_id: tx.seller_id,
          title: 'Paiement Reçu !',
          message: `Le paiement pour l'annonce "${tx.listings?.title}" a été finalisé par l'acheteur.`,
          type: 'success',
          link: '/dashboard/transactions'
        })

        setTransactions(transactions.map(t => t.id === txId ? { ...t, status: 'finalized' } : t))
        setPaymentStep('success')
      } else {
        alert(error.message)
        setShowPaymentModal(null)
      }
    }

  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const [
          { data: txData },
          { data: reviewData }
        ] = await Promise.all([
          supabase
            .from('transactions')
            .select(`
              *,
              listings (*),
              buyer:buyer_id (*),
              seller:seller_id (*)
            `)
            .or(`seller_id.eq.${user.id},buyer_id.eq.${user.id}`)
            .neq('status', 'pending')
            .order('updated_at', { ascending: false }),
          supabase
            .from('reviews')
            .select('transaction_id')
            .eq('reviewer_id', user.id)
        ])
        
        if (txData) setTransactions(txData as any)
        if (reviewData) setReviewedTxIds(reviewData.map(r => r.transaction_id))
      }
      setLoading(false)
    }

    fetchTransactions()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Récupération de l'historique...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-24">
      {/* Header */}
      <section className="space-y-6">
        <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
          Historique des <span className="text-accent italic">Flux</span>
        </h1>
        <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Suivez vos ventes, achats et collectes finalisées.</p>
      </section>

      {transactions.length > 0 ? (
        <div className="grid grid-cols-1 gap-8">
          {transactions.map((tx) => {
            const isSeller = tx.seller_id === user?.id
            const otherParty = isSeller ? tx.buyer : tx.seller
            
            return (
              <motion.div 
                key={tx.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border-2 border-border/50 rounded-[3.5rem] p-8 md:p-12 shadow-soft hover:shadow-deep transition-all relative group overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] -z-0">
                  <Landmark className="w-64 h-64 text-primary" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10 items-center">
                  {/* Status & Type */}
                  <div className="lg:col-span-3 space-y-6 text-center lg:text-left">
                    <div className="inline-flex items-center space-x-3 px-6 py-3 rounded-2xl bg-primary/5 text-primary border border-primary/10 shadow-inner">
                      {isSeller ? (
                        <ArrowUpRight className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <ArrowDownLeft className="w-5 h-5 text-blue-500" />
                      )}
                      <span className="text-[10px] font-black uppercase tracking-widest">
                        {isSeller ? 'Vente / Collecte' : 'Achat / Demande'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className={`text-2xl font-black uppercase tracking-tighter ${
                        tx.status === 'accepted' ? 'text-emerald-500' : 
                        tx.status === 'finalized' ? 'text-primary' : 
                        'text-red-500'
                      }`}>
                        {tx.status}
                      </p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 flex items-center justify-center lg:justify-start space-x-2">
                        <Clock className="w-3 h-3" />
                        <span>MàJ {formatDistanceToNow(new Date(tx.updated_at), { addSuffix: true, locale: fr })}</span>
                      </p>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  <div className="lg:col-span-5 space-y-8 px-4 border-l border-r border-border/50">
                    <div className="flex items-center space-x-6">
                       <div className="w-20 h-20 bg-primary/5 rounded-3xl flex items-center justify-center border border-primary/10 shadow-soft">
                        {tx.listings?.images?.[0] ? (
                          <img src={tx.listings.images[0]} alt="" className="w-full h-full object-cover rounded-3xl" />
                        ) : (
                          <Package className="w-8 h-8 text-primary/40" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-black text-primary line-clamp-2 leading-tight uppercase tracking-tighter group-hover:text-accent transition-colors">{tx.listings?.title}</h3>
                        <p className="text-xs font-bold text-foreground/40 uppercase tracking-widest">ID: #{tx.id.slice(0, 8)}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-12">
                       <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Valeur Finale</p>
                        <p className="text-2xl font-black text-primary">{tx.price?.toLocaleString() || '---'} FCFA</p>
                       </div>
                       <div className="space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Quantité</p>
                        <p className="text-xl font-bold text-primary">{tx.quantity} {tx.listings?.unit}</p>
                       </div>
                    </div>
                  </div>

                  {/* Counterparty Info & Action */}
                  <div className="lg:col-span-4 space-y-8 text-right lg:pl-8">
                     <div className="flex flex-col items-center lg:items-end space-y-4">
                        <div className="flex items-center space-x-4">
                           <div className="space-y-1 text-right">
                              <h4 className="text-lg font-black text-primary">{otherParty?.company_name || otherParty?.full_name}</h4>
                              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{isSeller ? 'Acheteur' : 'Vendeur'}</p>
                           </div>
                           <Link href={`/profile/${otherParty?.id}`} className="w-16 h-16 bg-primary/5 text-primary rounded-2xl flex items-center justify-center font-black text-2xl border border-primary/10 shadow-soft group-hover:bg-primary group-hover:text-white transition-all duration-500">
                             {otherParty?.company_name?.[0] || otherParty?.full_name?.[0]}
                           </Link>
                        </div>
                        <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3">
                           <button className="bg-primary text-secondary p-3 rounded-2xl hover:bg-accent hover:text-white transition-all shadow-soft active:scale-95">
                              <MessageCircle className="w-6 h-6" />
                           </button>
                           <Link href={`/marketplace/${tx.listing_id}`} className="bg-white border-2 border-border/50 text-primary p-3 rounded-2xl hover:border-primary transition-all shadow-soft active:scale-95">
                              <Eye className="w-6 h-6" />
                           </Link>
                             {tx.status === 'accepted' && !isSeller && (
                               <button 
                                 onClick={() => handleFinalize(tx.id)}
                                 className="bg-accent text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-deep hover:bg-primary transition-all active:scale-95"
                               >
                                  Procéder au Paiement
                               </button>
                             )}
                             {tx.status === 'accepted' && isSeller && (
                               <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                  En attente paiement
                               </div>
                             )}
                             {tx.status === 'finalized' && !isSeller && !reviewedTxIds.includes(tx.id) && (
                                <button 
                                  onClick={() => setShowReviewModal({ 
                                    txId: tx.id, 
                                    listingId: tx.listing_id, 
                                    sellerId: tx.seller_id 
                                  })}
                                  className="bg-accent text-white px-8 py-3 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-deep hover:bg-primary transition-all active:scale-95 flex items-center gap-2"
                                >
                                   <Star className="w-4 h-4" />
                                   <span>Laisser un avis</span>
                                </button>
                             )}
                             {tx.status === 'finalized' && reviewedTxIds.includes(tx.id) && (
                                <div className="bg-primary/5 text-primary/40 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-primary/10 flex items-center gap-2">
                                   <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                   <span>Avis publié</span>
                                </div>
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="bg-primary/5 border-2 border-dashed border-primary/10 rounded-[4.5rem] p-32 text-center space-y-8 shadow-inner">
            <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-soft border border-primary/5">
              <TrendingUp className="w-12 h-12 text-primary opacity-20" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Historique Vide</h3>
              <p className="text-xl text-foreground/40 font-medium max-w-lg mx-auto">Toutes vos transactions passées apparaîtront ici pour un suivi précis de votre activité.</p>
            </div>
            <div className="pt-8">
               <Link href="/marketplace" className="btn-primary px-10 py-5 rounded-2xl shadow-deep uppercase tracking-widest text-xs">
                 Explorer les Offres
               </Link>
            </div>
          </div>
        )}

        {/* Payment Modal Simulation */}
        <AnimatePresence>
          {showPaymentModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowPaymentModal(null)}
                className="absolute inset-0 bg-primary/40 backdrop-blur-xl"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-white w-full max-w-lg rounded-[4rem] shadow-deep overflow-hidden border border-white/20"
              >
                {paymentStep === 'method' && (
                  <div className="p-12 space-y-12">
                    <div className="text-center space-y-4">
                      <div className="w-24 h-24 bg-accent/10 rounded-[2.5rem] flex items-center justify-center mx-auto">
                        <Wallet className="w-12 h-12 text-accent" />
                      </div>
                      <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Finaliser la Transaction</h3>
                      <p className="text-sm font-bold text-foreground/40 uppercase tracking-widest">Choisissez votre mode de paiement sécurisé</p>
                    </div>

                    <div className="space-y-4">
                      <button 
                        onClick={() => processPayment(showPaymentModal)}
                        className="w-full bg-[#ffcc00] text-black p-8 rounded-[2rem] flex items-center justify-between group hover:scale-[1.02] transition-all shadow-soft"
                      >
                        <div className="flex items-center space-x-6">
                          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center font-black text-xl">MTN</div>
                          <div className="text-left">
                            <p className="font-black uppercase tracking-tighter text-lg leading-none">MoMo</p>
                            <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">Mobile Money</p>
                          </div>
                        </div>
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                      </button>

                      <button 
                        onClick={() => processPayment(showPaymentModal)}
                        className="w-full bg-[#f44336] text-white p-8 rounded-[2rem] flex items-center justify-between group hover:scale-[1.02] transition-all shadow-soft"
                      >
                        <div className="flex items-center space-x-6">
                          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center font-black text-xl text-[#f44336]">OM</div>
                          <div className="text-left">
                            <p className="font-black uppercase tracking-tighter text-lg leading-none">Orange</p>
                            <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest mt-1">Orange Money</p>
                          </div>
                        </div>
                        <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                      </button>
                    </div>

                    <button 
                      onClick={() => setShowPaymentModal(null)}
                      className="w-full text-center text-xs font-black uppercase tracking-[0.2em] text-foreground/20 hover:text-primary transition-colors"
                    >
                      Annuler la transaction
                    </button>
                  </div>
                )}

                {paymentStep === 'processing' && (
                  <div className="p-20 text-center space-y-12">
                    <div className="relative">
                      <Loader2 className="w-24 h-24 text-accent animate-spin mx-auto" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldCheck className="w-8 h-8 text-primary animate-pulse" />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-2xl font-black text-primary uppercase tracking-tighter">Sécurisation du flux...</h4>
                      <p className="text-sm font-bold text-foreground/40 leading-relaxed uppercase tracking-widest max-w-xs mx-auto">
                        Veuillez valider l'opération sur votre téléphone pour confirmer la transaction.
                      </p>
                    </div>
                  </div>
                )}

                {paymentStep === 'success' && (
                  <div className="p-20 text-center space-y-12 bg-emerald-50">
                    <div className="w-24 h-24 bg-emerald-100 rounded-[2.5rem] flex items-center justify-center mx-auto text-emerald-600 shadow-soft">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-3xl font-black text-emerald-900 uppercase tracking-tighter">Transaction Réussie !</h4>
                      <p className="text-sm font-bold text-emerald-700/60 leading-relaxed uppercase tracking-widest max-w-xs mx-auto">
                        Le vendeur a été notifié. Votre ressource est désormais sécurisée.
                      </p>
                    </div>
                    <button 
                      onClick={() => setShowPaymentModal(null)}
                      className="bg-emerald-600 text-white px-12 py-5 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-deep hover:bg-emerald-700 transition-all active:scale-95"
                    >
                      Retour aux transactions
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          )}
          </AnimatePresence>
  
          {showReviewModal && (
            <ReviewModal 
              txId={showReviewModal.txId}
              listingId={showReviewModal.listingId}
              sellerId={showReviewModal.sellerId}
              onClose={() => setShowReviewModal(null)}
              onSuccess={() => setReviewedTxIds([...reviewedTxIds, showReviewModal.txId])}
            />
          )}
      </div>
    )
  }

