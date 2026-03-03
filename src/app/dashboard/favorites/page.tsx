'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import ListingCard from '@/components/marketplace/ListingCard'
import { Listing } from '@/lib/types'
import { motion } from 'framer-motion'
import { 
  Heart, Loader2, PackageSearch, 
  ArrowRight, Search, FilterX 
} from 'lucide-react'
import Link from 'next/link'

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchFavorites() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data, error } = await supabase
        .from('favorites')
        .select(`
          listing:listing_id (
            *,
            profiles:seller_id (id, full_name, company_name, is_verified, rating),
            categories:category_id (name, slug, type)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (data) {
        setFavorites(data.map(f => f.listing))
      }
      setLoading(false)
    }

    fetchFavorites()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest text-xs">Chargement de vos favoris...</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Mes <span className="text-accent italic">Favoris</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Retrouvez les offres que vous avez sauvegardées</p>
        </div>
      </section>

      {favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {favorites.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-40 space-y-10 bg-primary/5 rounded-[5rem] border-4 border-dashed border-primary/10">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-soft relative">
            <Heart className="w-16 h-16 text-accent opacity-20" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Search className="w-8 h-8 text-primary opacity-30" />
            </div>
          </div>
          <div className="text-center space-y-4 max-w-md">
            <h3 className="text-4xl font-black text-primary uppercase tracking-tighter">Liste vide</h3>
            <p className="text-xl text-foreground/50 font-medium leading-relaxed uppercase tracking-widest text-xs">
              Vous n'avez sauvegardé aucune ressource pour le moment.
            </p>
          </div>
          <Link 
            href="/marketplace" 
            className="bg-primary text-white px-12 py-6 rounded-3xl text-xl font-black shadow-deep hover:bg-accent transition-all active:scale-95 flex items-center gap-4"
          >
            <PackageSearch className="w-6 h-6" />
            <span>Explorer la Marketplace</span>
          </Link>
        </div>
      )}
    </div>
  )
}
