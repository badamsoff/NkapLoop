'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import { 
  MapPin, Recycle, RefreshCcw, Leaf, 
  ArrowLeft, ShieldCheck, Clock, CheckCircle2,
  Package, DollarSign, Info, Loader2,
  ChevronRight, MessageCircle, Send, Star,
  TrendingUp, TreeDeciduous, Zap, Share2, Heart,
  ArrowRight
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Listing, Profile, Transaction } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function ListingDetailsPage() {
  const params = useParams()
  const id = params?.id as string
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)
  const [requestStatus, setRequestStatus] = useState<'idle' | 'loading' | 'success'>('idle')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [activeImage, setActiveImage] = useState(0)
  
  const [isFavorited, setIsFavorited] = useState(false)
  const [contacting, setContacting] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function fetchData() {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)

      const { data, error } = await supabase
        .from('listings')
        .select(`
          *,
          profiles:seller_id (*),
          categories:category_id (*)
        `)
        .eq('id', id)
        .single()

      if (data) setListing(data as any)

      if (user) {
        // Check if favorited
        const { data: favData } = await supabase
          .from('favorites')
          .select('*')
          .eq('user_id', user.id)
          .eq('listing_id', id)
          .single()
        if (favData) setIsFavorited(true)
      }

      setLoading(false)
    }
    fetchData()
  }, [id])

  const handleToggleFavorite = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    if (isFavorited) {
      await supabase
        .from('favorites')
        .delete()
        .eq('user_id', currentUser.id)
        .eq('listing_id', id)
      setIsFavorited(false)
    } else {
      await supabase
        .from('favorites')
        .insert({ user_id: currentUser.id, listing_id: id })
      setIsFavorited(true)
    }
  }

  const handleContactSeller = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    if (currentUser.id === listing?.seller_id) {
      alert("C'est votre propre annonce !")
      return
    }

    setContacting(true)

    // Check if conversation exists
    const { data: existingConv } = await supabase
      .from('conversations')
      .select('id')
      .or(`and(buyer_id.eq.${currentUser.id},seller_id.eq.${listing?.seller_id}),and(buyer_id.eq.${listing?.seller_id},seller_id.eq.${currentUser.id})`)
      .eq('listing_id', id)
      .single()

    if (existingConv) {
      router.push(`/dashboard/messages/${existingConv.id}`)
    } else {
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
          buyer_id: currentUser.id,
          seller_id: listing?.seller_id,
          listing_id: id
        })
        .select()
        .single()

      if (newConv) {
        // Send initial system message or notification
        router.push(`/dashboard/messages/${newConv.id}`)
      } else {
        alert(error.message)
      }
    }
    setContacting(false)
  }

  const handleRequest = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    setRequestStatus('loading')
    
    const { error } = await supabase.from('transactions').insert({
      listing_id: id,
      buyer_id: currentUser.id,
      seller_id: listing?.seller_id,
      status: 'pending',
      price: listing?.price,
      quantity: listing?.quantity
    })

    if (error) {
      alert(error.message)
      setRequestStatus('idle')
    } else {
      // Send notification to seller
      await supabase.from('notifications').insert({
        user_id: listing?.seller_id,
        title: 'Nouvelle Demande !',
        message: `${currentUser.user_metadata?.company_name || 'Un utilisateur'} s'intéresse à votre annonce: ${listing?.title}`,
        type: 'info',
        link: '/dashboard/requests'
      })

      setRequestStatus('success')
      setTimeout(() => setRequestStatus('idle'), 5000)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Chargement de l'offre...</p>
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-8 px-6">
        <h1 className="text-4xl font-black text-primary text-center">Annonce introuvable</h1>
        <Link href="/marketplace" className="btn-primary inline-flex">Retour à la marketplace</Link>
      </div>
    )
  }

  const getIcon = (type: string | undefined) => {
    switch (type) {
      case 'recyclable': return <Recycle className="w-6 h-6" />
      case 'reconditioned': return <RefreshCcw className="w-6 h-6" />
      case 'service': return <Leaf className="w-6 h-6" />
      default: return <Recycle className="w-6 h-6" />
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50 px-6 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/marketplace" className="flex items-center space-x-2 text-primary font-bold group">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="uppercase tracking-widest text-xs font-black">Retour</span>
          </Link>
            <div className="flex items-center space-x-4">
              <button className="p-3 bg-primary/5 rounded-2xl text-primary hover:bg-primary hover:text-white transition-all">
                <Share2 className="w-5 h-5" />
              </button>
              <button 
                onClick={handleToggleFavorite}
                className={`p-3 rounded-2xl transition-all ${isFavorited ? 'bg-accent text-white' : 'bg-primary/5 text-primary hover:bg-primary hover:text-white'}`}
              >
                <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            </div>

        </div>
      </nav>

      <div className="container mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          
          {/* Gallery & Description */}
          <div className="lg:col-span-7 space-y-12">
            <section className="space-y-6">
              <div className="relative aspect-[16/10] rounded-[3.5rem] overflow-hidden bg-primary/5 border-2 border-border/50 group shadow-soft">
                <img 
                  src={listing.images[activeImage] || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=1200'} 
                  alt={listing.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-8 left-8">
                  <div className="bg-primary/90 backdrop-blur-md text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-deep flex items-center space-x-2">
                    {getIcon(listing.categories?.type)}
                    <span>{listing.categories?.name}</span>
                  </div>
                </div>
              </div>
              
              {listing.images.length > 1 && (
                <div className="grid grid-cols-4 gap-6">
                  {listing.images.map((img, i) => (
                    <button 
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`aspect-square rounded-3xl overflow-hidden border-4 transition-all ${activeImage === i ? 'border-accent shadow-soft scale-95' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border-2 border-border/50 rounded-[3.5rem] p-12 space-y-12 shadow-soft relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-[0.02] -z-0">
                <Info className="w-64 h-64 text-primary" />
              </div>
              
              <div className="space-y-6 relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-foreground/40 text-xs font-black uppercase tracking-widest flex items-center space-x-2">
                    <Clock className="w-3 h-3" />
                    <span>Publié {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true, locale: fr })}</span>
                  </span>
                </div>
                
                <h1 className="text-5xl md:text-6xl font-black text-primary tracking-tighter leading-none">
                  {listing.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-8 text-lg text-foreground/60 font-bold pt-4">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-6 h-6 text-accent" />
                    <span>{listing.city}</span>
                  </div>
                  <div className="w-px h-6 bg-border hidden md:block" />
                  <div className="flex items-center space-x-3">
                    <Package className="w-6 h-6 text-accent" />
                    <span>{listing.quantity} {listing.unit}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-6 pt-12 border-t border-border/50 relative z-10">
                <h3 className="text-2xl font-black text-primary uppercase tracking-widest text-sm flex items-center space-x-3">
                  <span className="w-8 h-1 bg-accent rounded-full" />
                  <span>Description détaillée</span>
                </h3>
                <p className="text-xl text-foreground/60 leading-relaxed font-medium whitespace-pre-line">
                  {listing.description}
                </p>
              </div>

              {/* Impact Card Inside Description */}
              <div className="bg-accent rounded-[2.5rem] p-10 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
                  <TrendingUp className="w-24 h-24" />
                </div>
                <div className="space-y-4 relative z-10">
                  <div className="flex items-center space-x-3">
                    <TreeDeciduous className="w-6 h-6" />
                    <span className="text-xs font-black uppercase tracking-widest">Impact Carbone</span>
                  </div>
                  <h4 className="text-4xl font-black">-{listing.impact_co2_kg} kg de CO₂</h4>
                  <p className="text-white/80 font-medium leading-relaxed">
                    Évitez l'extraction de nouvelles ressources et réduisez l'empreinte carbone industrielle en revalorisant cette matière.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar: Actions & Seller */}
          <div className="lg:col-span-5 space-y-8">
            <section className="bg-primary text-white rounded-[3.5rem] p-12 shadow-deep space-y-12 sticky top-36">
              <div className="space-y-4">
                <p className="text-white/40 font-black uppercase tracking-widest text-xs">Prix Proposé</p>
                <div className="flex items-baseline space-x-4">
                  <h2 className="text-6xl font-black">
                    {listing.price ? listing.price.toLocaleString() : '---'} 
                    <span className="text-2xl text-white/40 ml-2">FCFA</span>
                  </h2>
                </div>
                {listing.is_negotiable && (
                  <div className="inline-flex items-center space-x-2 bg-white/10 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">
                    <CheckCircle2 className="w-3 h-3 text-accent" />
                    <span>Ouvert à la négociation</span>
                  </div>
                )}
              </div>

                <div className="space-y-4">
                  <AnimatePresence mode="wait">
                    {requestStatus === 'success' ? (
                      <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-accent text-white py-8 rounded-[2rem] flex items-center justify-center space-x-4 shadow-soft"
                      >
                        <CheckCircle2 className="w-8 h-8" />
                        <span className="text-xl font-black uppercase tracking-widest">Demande envoyée !</span>
                      </motion.div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        <button 
                          onClick={handleRequest}
                          disabled={requestStatus === 'loading'}
                          className="w-full py-8 rounded-[2rem] text-xl font-black uppercase tracking-widest transition-all shadow-deep active:scale-95 disabled:opacity-70 flex items-center justify-center space-x-4 bg-accent hover:bg-white hover:text-primary group"
                        >
                          {requestStatus === 'loading' ? (
                            <Loader2 className="w-8 h-8 animate-spin" />
                          ) : (
                            <>
                              <span>Faire une demande</span>
                              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                            </>
                          )}
                        </button>
                        
                        <button 
                          onClick={handleContactSeller}
                          disabled={contacting}
                          className="w-full py-6 rounded-[2rem] text-lg font-black uppercase tracking-widest transition-all shadow-soft active:scale-95 disabled:opacity-70 flex items-center justify-center space-x-4 bg-white/10 border-2 border-white/20 hover:bg-white hover:text-primary group"
                        >
                          {contacting ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                          ) : (
                            <>
                              <MessageCircle className="w-6 h-6" />
                              <span>Contacter le vendeur</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </AnimatePresence>
                  <p className="text-center text-white/30 text-[10px] font-bold uppercase tracking-widest px-8 leading-relaxed">
                    Pas de transaction immédiate. Le vendeur recevra votre offre et vous contactera pour finaliser.
                  </p>
                </div>


              <div className="pt-10 border-t border-white/10 space-y-10">
                <Link href={`/profile/${listing.seller_id}`} className="flex items-center gap-6 group">
                  <div className="relative">
                    <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center border border-white/5 group-hover:border-accent transition-all overflow-hidden shadow-soft">
                      {listing.profiles?.company_logo ? (
                        <img src={listing.profiles.company_logo} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl font-black text-white">{listing.profiles?.company_name?.[0]}</span>
                      )}
                    </div>
                    {listing.profiles?.is_verified && (
                      <div className="absolute -bottom-2 -right-2 bg-accent text-white p-1.5 rounded-xl border-4 border-primary">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 flex-grow">
                    <h4 className="text-xl font-black group-hover:text-accent transition-colors">{listing.profiles?.company_name}</h4>
                    <div className="flex items-center gap-4 text-white/40 text-sm font-bold">
                      <div className="flex items-center gap-1 text-accent">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{listing.profiles?.rating || '5.0'}</span>
                      </div>
                      <div className="w-1 h-1 bg-white/10 rounded-full" />
                      <span>{listing.profiles?.city || 'Douala'}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-6 h-6 text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </Link>

                <div className="bg-white/5 rounded-[2.5rem] p-8 space-y-6 border border-white/5">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center text-accent">
                      <MessageCircle className="w-7 h-7" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-black uppercase tracking-widest text-white/30">Réponse moyenne</p>
                      <p className="text-lg font-bold">Moins de 2h</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
