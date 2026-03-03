'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile, Listing, ImpactStats } from '@/lib/types'
import { motion } from 'framer-motion'
import { 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Star, 
  TrendingUp, 
  Recycle, 
  Zap, 
  Award,
  Loader2,
  Package,
  UserCircle2
} from 'lucide-react'
import ListingCard from '@/components/marketplace/ListingCard'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function ProfilePage() {
  const { id } = useParams()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [listings, setListings] = useState<Listing[]>([])
  const [impact, setImpact] = useState<ImpactStats | null>(null)
  const [reviews, setReviews] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [contacting, setContacting] = useState(false)
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function fetchProfileData() {
      if (!id) return
      setLoading(true)

      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)

      // Fetch profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single()
      
      if (profileData) setProfile(profileData)

      // Fetch listings
      const { data: listingsData } = await supabase
        .from('listings')
        .select(`
          *,
          profiles:seller_id (full_name, company_name, is_verified, rating),
          categories:category_id (name, slug, type)
        `)
        .eq('seller_id', id)
        .order('created_at', { ascending: false })
      
      if (listingsData) setListings(listingsData as any)

      // Fetch impact stats
      const { data: impactData } = await supabase
        .from('impact_stats')
        .select('*')
        .eq('user_id', id)
        .single()
      
      if (impactData) setImpact(impactData)

      // Fetch reviews
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:reviewer_id (full_name, company_name, logo_url)
        `)
        .eq('seller_id', id)
        .order('created_at', { ascending: false })
      
      if (reviewsData) setReviews(reviewsData)

      setLoading(false)
    }

    fetchProfileData()
  }, [id])

  const handleContactSeller = async () => {
    if (!currentUser) {
      router.push('/login')
      return
    }

    if (currentUser.id === id) {
      alert("C'est votre propre profil !")
      return
    }

    setContacting(true)

    // Check if conversation exists (without listing_id constraint for general contact)
    const { data: existingConv } = await supabase
      .from('conversations')
      .select('id')
      .or(`and(user_1.eq.${currentUser.id},user_2.eq.${id}),and(user_1.eq.${id},user_2.eq.${currentUser.id})`)
      .is('listing_id', null)
      .single()

    if (existingConv) {
      router.push(`/dashboard/messages/${existingConv.id}`)
    } else {
      const { data: newConv, error } = await supabase
        .from('conversations')
        .insert({
          user_1: currentUser.id,
          user_2: id,
          listing_id: null
        })
        .select()
        .single()

      if (newConv) {
        router.push(`/dashboard/messages/${newConv.id}`)
      } else {
        alert(error.message)
      }
    }
    setContacting(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Chargement du profil...</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
        <h1 className="text-4xl font-black text-primary">Profil introuvable</h1>
        <p className="text-foreground/50">L'utilisateur que vous recherchez n'existe pas ou a été suspendu.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-24 space-y-24">
      {/* Profile Header Card */}
      <section className="relative">
        <div className="absolute inset-0 bg-primary/5 blur-[120px] -z-10 rounded-[4rem]"></div>
        <div className="bg-white border-2 border-border/50 rounded-[4rem] p-12 md:p-20 shadow-deep relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity">
            <Award className="w-64 h-64 text-primary" />
          </div>
          
          <div className="flex flex-col md:flex-row items-center md:items-start gap-16 relative z-10">
            {/* Avatar / Logo */}
            <div className="relative">
              <div className="w-48 h-48 bg-primary/5 rounded-[3rem] flex items-center justify-center border-4 border-white shadow-soft overflow-hidden group-hover:rotate-3 transition-transform duration-500">
                {profile.company_logo ? (
                  <img src={profile.company_logo} alt={profile.company_name || ''} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-6xl font-black text-primary">{profile.company_name?.[0] || profile.full_name?.[0]}</span>
                )}
              </div>
              {profile.is_verified && (
                <div className="absolute -bottom-4 -right-4 bg-accent text-white p-4 rounded-3xl shadow-deep border-4 border-white">
                  <ShieldCheck className="w-8 h-8" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-grow text-center md:text-left space-y-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                  <h1 className="text-5xl md:text-6xl font-black text-primary tracking-tighter">
                    {profile.company_name || profile.full_name}
                  </h1>
                  <span className="bg-primary/5 text-primary px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest border border-primary/10">
                    {profile.role === 'seller' ? 'Vendeur' : profile.role === 'recycler' ? 'Recycleur' : profile.role === 'service_provider' ? 'Prestataire' : 'Acheteur'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-foreground/50 font-bold">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-primary" />
                    <span>{profile.city || 'Cameroun'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-accent">
                    <Star className="w-5 h-5 fill-current" />
                    <span>{profile.rating} ({profile.total_reviews} avis)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    <span>Membre depuis {format(new Date(profile.created_at), 'MMMM yyyy', { locale: fr })}</span>
                  </div>
                </div>
              </div>

              <p className="text-xl text-foreground/60 leading-relaxed max-w-3xl">
                {profile.description || 'Ce profil n\'a pas encore de description. NkapLoop vérifie les informations pour garantir la sécurité des transactions.'}
              </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-4">
                  <a href={`tel:${profile.phone}`} className="btn-primary px-8 py-4 flex items-center gap-3">
                    <Phone className="w-5 h-5" />
                    <span>Contacter par Téléphone</span>
                  </a>
                  <button 
                    onClick={handleContactSeller}
                    disabled={contacting}
                    className="btn-secondary px-8 py-4 flex items-center gap-3 disabled:opacity-50"
                  >
                    {contacting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
                    <span>Envoyer un Message</span>
                  </button>
                </div>

            </div>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      {impact && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-primary p-12 rounded-[3.5rem] text-white space-y-6 shadow-deep relative overflow-hidden group"
          >
             <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Recycle className="w-24 h-24" />
            </div>
            <p className="text-white/60 font-black uppercase tracking-widest text-sm">Volume Recyclé</p>
            <h3 className="text-6xl font-black">{impact.total_tonnes_recycled} <span className="text-2xl opacity-50">T</span></h3>
            <p className="text-white/80 font-medium">Matières réinjectées dans le circuit.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-accent p-12 rounded-[3.5rem] text-white space-y-6 shadow-deep relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Zap className="w-24 h-24" />
            </div>
            <p className="text-white/60 font-black uppercase tracking-widest text-sm">Impact CO₂</p>
            <h3 className="text-6xl font-black">{impact.total_co2_avoided_kg} <span className="text-2xl opacity-50">Kg</span></h3>
            <p className="text-white/80 font-medium">Émissions évitées grâce à l'activité.</p>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white border-2 border-border/50 p-12 rounded-[3.5rem] text-primary space-y-6 shadow-soft relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-24 h-24 text-primary" />
            </div>
            <p className="text-primary/40 font-black uppercase tracking-widest text-sm">Volume Éco</p>
            <h3 className="text-5xl font-black">{impact.total_economic_volume.toLocaleString()} <span className="text-xl opacity-50">FCFA</span></h3>
            <p className="text-primary/60 font-medium">Valeur générée par l'économie circulaire.</p>
          </motion.div>
        </section>
      )}

      {/* Listings Section */}
      <section className="space-y-12">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-4xl font-black text-primary tracking-tighter uppercase">Annonces Actives</h2>
            <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
          </div>
          <span className="text-sm font-black uppercase tracking-widest text-primary/40">{listings.length} Résultats</span>
        </div>

        {listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="bg-primary/5 border-2 border-dashed border-primary/10 rounded-[4rem] p-32 text-center space-y-8">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <Package className="w-12 h-12 text-primary opacity-40" />
            </div>
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Aucune annonce active</h3>
              <p className="text-xl text-foreground/50 max-w-lg mx-auto font-medium">Ce vendeur n'a pas d'annonces publiées pour le moment.</p>
            </div>
          </div>
        )}
      </section>

      {/* Reviews Section */}
      <section className="space-y-12 pb-20">
        <div className="flex items-center justify-between px-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-4xl font-black text-primary tracking-tighter uppercase">Avis de la Communauté</h2>
            <div className="w-2 h-2 bg-accent rounded-full" />
          </div>
          <div className="flex items-center space-x-2 text-accent">
            <Star className="w-5 h-5 fill-current" />
            <span className="text-xl font-black">{profile.rating}</span>
            <span className="text-sm font-bold text-primary/40 uppercase tracking-widest">({reviews.length} avis)</span>
          </div>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {reviews.map((review) => (
              <motion.div 
                key={review.id}
                whileHover={{ scale: 1.02 }}
                className="bg-white border-2 border-border/50 p-8 rounded-[2.5rem] shadow-soft space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center border border-border/50 overflow-hidden">
                       {review.profiles?.logo_url ? (
                         <img src={review.profiles.logo_url} alt="" className="w-full h-full object-cover" />
                       ) : (
                         <UserCircle2 className="w-6 h-6 text-primary/20" />
                       )}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm font-black text-primary uppercase tracking-tighter">{review.profiles?.company_name || review.profiles?.full_name}</p>
                      <p className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest">{format(new Date(review.created_at), 'dd MMM yyyy', { locale: fr })}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-accent fill-current' : 'text-foreground/10'}`} />
                    ))}
                  </div>
                </div>
                <p className="text-base text-foreground/60 leading-relaxed font-medium italic">
                  "{review.comment}"
                </p>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white border-2 border-border/50 rounded-[4rem] p-20 text-center space-y-6">
             <div className="w-20 h-20 bg-[#f8f9fa] rounded-full flex items-center justify-center mx-auto">
               <Star className="w-10 h-10 text-primary/10" />
             </div>
             <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Aucun avis pour le moment</p>
          </div>
        )}
      </section>
    </div>
  )
}
