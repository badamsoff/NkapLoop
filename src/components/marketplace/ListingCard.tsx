'use client'

import { MapPin, Recycle, RefreshCcw, Leaf, ArrowRight, ShieldCheck, Clock, TrendingUp, Heart } from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Listing } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface ListingCardProps {
  listing: Listing
  viewMode?: 'grid' | 'list'
}

export default function ListingCard({ listing, viewMode = 'grid' }: ListingCardProps) {
    const [isFavorited, setIsFavorited] = useState(false)
    const [user, setUser] = useState<any>(null)
    const supabase = createClient()

    useEffect(() => {
      supabase.auth.getUser().then(({ data: { user } }) => {
        setUser(user)
        if (user) {
          supabase
            .from('favorites')
            .select('*')
            .eq('user_id', user.id)
            .eq('listing_id', listing.id)
            .single()
            .then(({ data }) => {
              if (data) setIsFavorited(true)
            })
        }
      })
    }, [listing.id])

    const handleToggleFavorite = async (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      
      if (!user) return

      if (isFavorited) {
        await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', listing.id)
        setIsFavorited(false)
      } else {
        await supabase
          .from('favorites')
          .insert({ user_id: user.id, listing_id: listing.id })
        setIsFavorited(true)
      }
    }

    const getIcon = (type: string | undefined) => {
      switch (type) {
        case 'recyclable': return <Recycle className="w-5 h-5" />
        case 'reconditioned': return <RefreshCcw className="w-5 h-5" />
        case 'service': return <Leaf className="w-5 h-5" />
        default: return <Recycle className="w-5 h-5" />
      }
    }
  
    const getTypeColor = (type: string | undefined) => {
      switch (type) {
        case 'recyclable': return 'bg-primary'
        case 'reconditioned': return 'bg-accent'
        case 'service': return 'bg-primary/80'
        default: return 'bg-primary'
      }
    }

    const getConditionLabel = (condition: string | undefined) => {
      switch (condition) {
        case 'new': return 'Neuf'
        case 'used_good': return 'Très bon état'
        case 'used_fair': return 'État correct'
        case 'used': return 'D\'occasion'
        case 'scrap': return 'Ferraille / Brut'
        case 'refurbished': return 'Reconditionné'
        case 'to_repair': return 'À reconditionner'
        default: return null
      }
    }

    const isList = viewMode === 'list'
  
    return (
      <motion.div 
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-white border-2 border-border/50 rounded-[2.5rem] shadow-soft overflow-hidden group hover:shadow-deep hover:border-primary/20 transition-all duration-500 flex ${isList ? 'flex-col md:flex-row h-auto' : 'flex-col h-full'}`}
      >
        {/* Image Container */}
        <div className={`relative overflow-hidden ${isList ? 'md:w-1/3 aspect-[4/3] md:aspect-auto' : 'aspect-[4/3]'}`}>
          <img 
            src={listing.images[0] || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=600'} 
            alt={listing.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute top-6 left-6 flex flex-col gap-3">
            <div className={`${getTypeColor(listing.categories?.type)} text-white p-2.5 rounded-2xl shadow-soft flex items-center justify-center`}>
              {getIcon(listing.categories?.type)}
            </div>
            {listing.profiles?.is_verified && (
              <div className="bg-white/90 backdrop-blur-md text-primary px-3 py-1.5 rounded-full flex items-center space-x-1.5 shadow-soft border border-border/50">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Vérifié</span>
              </div>
            )}
            {getConditionLabel(listing.condition) && (
              <div className="bg-accent/90 backdrop-blur-md text-white px-3 py-1.5 rounded-full flex items-center space-x-1.5 shadow-soft border border-white/20">
                <TrendingUp className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">{getConditionLabel(listing.condition)}</span>
              </div>
            )}
          </div>
          
            <div className="absolute top-6 right-6 z-10">
              <button 
                onClick={handleToggleFavorite}
                className={`p-3 rounded-2xl transition-all shadow-soft backdrop-blur-md ${isFavorited ? 'bg-accent text-white' : 'bg-white/80 text-primary hover:bg-primary hover:text-white'}`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            </div>
            
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">

            <p className="text-secondary/70 text-[10px] font-black uppercase tracking-widest flex items-center space-x-2">
              <Clock className="w-3 h-3" />
              <span>{formatDistanceToNow(new Date(listing.created_at), { addSuffix: true, locale: fr })}</span>
            </p>
          </div>
        </div>

        {/* Content */}
        <div className={`p-8 flex flex-col flex-grow ${isList ? 'md:w-2/3 space-y-4' : 'space-y-6'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
               <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">{listing.categories?.name}</span>
               {listing.is_negotiable && <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/5 text-primary rounded-full uppercase tracking-tighter border border-primary/10">Négociable</span>}
            </div>
            <span className="text-primary font-black text-2xl tracking-tighter">
              {listing.price ? `${listing.price.toLocaleString()} FCFA` : 'Prix à discuter'}
            </span>
          </div>
          
          <div className="space-y-2">
            <h3 className={`font-black text-primary group-hover:text-accent transition-colors leading-tight tracking-tighter uppercase ${isList ? 'text-3xl' : 'text-2xl line-clamp-2'}`}>
              {listing.title}
            </h3>
            
            <div className="flex items-center gap-6 text-sm text-foreground/60">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-bold">{listing.city}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-border rounded-full" />
                <span className="font-bold">{listing.quantity} {listing.unit}</span>
              </div>
            </div>
          </div>
          
          <p className={`text-sm text-foreground/50 leading-relaxed flex-grow font-medium ${isList ? 'line-clamp-3' : 'line-clamp-3'}`}>
            {listing.description || 'Aucune description fournie.'}
          </p>

          <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-border/50`}>
            <Link href={`/profile/${listing.seller_id}`} className="flex items-center space-x-3 group/profile">
              <div className="w-12 h-12 bg-primary/5 rounded-full flex items-center justify-center border border-primary/10 group-hover/profile:border-accent transition-colors shadow-soft">
                <span className="text-primary font-black text-sm group-hover/profile:text-accent">{listing.profiles?.company_name?.[0] || 'U'}</span>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-black uppercase tracking-widest text-primary group-hover/profile:text-accent transition-colors">{listing.profiles?.company_name || 'Utilisateur'}</p>
                <div className="flex items-center gap-1">
                   <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                   <p className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest">Actif maintenant</p>
                </div>
              </div>
            </Link>
            
            <Link href={`/marketplace/${listing.id}`} className="bg-primary text-white px-8 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:bg-accent transition-all flex items-center justify-center gap-3 group/btn shadow-soft active:scale-95">
              <span>Voir l'offre</span>
              <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </motion.div>
    )
}
