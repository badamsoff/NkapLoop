'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Star, Loader2, X, CheckCircle2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface ReviewModalProps {
  txId: string
  listingId: string
  sellerId: string
  onClose: () => void
  onSuccess: () => void
}

export default function ReviewModal({ txId, listingId, sellerId, onClose, onSuccess }: ReviewModalProps) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('reviews')
      .insert({
        transaction_id: txId,
        listing_id: listingId,
        seller_id: sellerId,
        reviewer_id: user.id,
        rating,
        comment
      })

    if (!error) {
      // Update seller rating
      const { data: reviews } = await supabase
        .from('reviews')
        .select('rating')
        .eq('seller_id', sellerId)
      
      if (reviews) {
        const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length
        await supabase
          .from('profiles')
          .update({ 
            rating: avgRating,
            total_reviews: reviews.length
          })
          .eq('id', sellerId)
      }

      setSuccess(true)
      setTimeout(() => {
        onSuccess()
        onClose()
      }, 2000)
    } else {
      alert(error.message)
    }
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-primary/40 backdrop-blur-xl"
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white w-full max-w-lg rounded-[4rem] shadow-deep overflow-hidden border border-white/20 p-12"
      >
        <button onClick={onClose} className="absolute top-8 right-8 p-3 hover:bg-primary/5 rounded-2xl transition-colors">
          <X className="w-6 h-6 text-primary/20" />
        </button>

        {success ? (
          <div className="text-center space-y-8 py-12">
            <div className="w-24 h-24 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center mx-auto text-emerald-600 shadow-soft">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Merci pour votre avis !</h3>
              <p className="text-sm font-bold text-foreground/40 leading-relaxed uppercase tracking-widest max-w-xs mx-auto">
                Votre retour aide la communauté NkapLoop à rester fiable et performante.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-accent/10 rounded-[2rem] flex items-center justify-center mx-auto">
                <Star className="w-10 h-10 text-accent fill-current" />
              </div>
              <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Évaluez l'expérience</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 leading-relaxed">
                Comment s'est déroulée la transaction avec le partenaire ?
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex items-center justify-center space-x-4">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className={`p-2 transition-all ${rating >= s ? 'text-accent scale-110' : 'text-primary/10 hover:text-primary/20'}`}
                  >
                    <Star className={`w-10 h-10 ${rating >= s ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-4">Commentaire (Optionnel)</label>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Service rapide, matière de qualité..."
                  className="w-full bg-primary/5 border-2 border-border/50 rounded-[2rem] px-8 py-5 text-sm font-bold focus:outline-none focus:border-primary transition-all resize-none h-32 shadow-soft"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-secondary py-6 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Publier l'avis</span>}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
