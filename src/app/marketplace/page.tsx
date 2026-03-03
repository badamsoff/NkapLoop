'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import MarketplaceFilters from '@/components/marketplace/MarketplaceFilters'
import ListingCard from '@/components/marketplace/ListingCard'
import { Listing, Category } from '@/lib/types'
import { motion } from 'framer-motion'
import { Loader2, PackageSearch, FilterX, Grid3X3, List, Search, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', category: '', subCategory: '', city: '', condition: '', priceRange: [0, 10000000] })
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
    const [showMobileFilters, setShowMobileFilters] = useState(false)
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
  
    const supabase = createClient()
  
    useEffect(() => {
      supabase.auth.getUser().then(async ({ data }) => {
        if (data.user) {
          setUser(data.user)
          const { data: profData } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
          if (profData) setProfile(profData)
        }
      })
    }, [])

    useEffect(() => {
      async function fetchData() {

      setLoading(true)
      
      const { data: catData } = await supabase.from('categories').select('*').order('name')
      if (catData) setCategories(catData)

      let query = supabase
        .from('listings')
        .select(`
          *,
          profiles:seller_id (id, full_name, company_name, is_verified, rating),
          categories:category_id (name, slug, type)
        `)
        .order('created_at', { ascending: false })

      if (filters.search) query = query.ilike('title', `%${filters.search}%`)
      if (filters.category) query = query.eq('category_id', filters.category)
      if (filters.subCategory) query = query.eq('sub_category_id', filters.subCategory)
      if (filters.city) query = query.eq('city', filters.city)
      if (filters.condition) query = query.eq('condition', filters.condition)
      if (filters.priceRange) {
        query = query.gte('price', filters.priceRange[0]).lte('price', filters.priceRange[1])
      }

      const { data: listData, error } = await query
      if (listData) setListings(listData as any)
      
      setLoading(false)
    }

    fetchData()
  }, [filters])

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Search Header */}
      <section className="bg-primary pt-32 pb-20 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="grid grid-cols-12 h-full gap-px bg-white/20">
            {Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-full border-r border-white/20" />)}
          </div>
        </div>
        
          <div className="container mx-auto px-6 relative z-10 text-center space-y-12">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none">
                Marketplace <br /> <span className="text-accent italic">Industrielle</span>
              </h1>
              <p className="text-lg md:text-xl text-secondary/60 font-medium max-w-2xl mx-auto uppercase tracking-widest text-xs">
                Matières secondaires • Équipements • Services Circulaires
              </p>
            </div>

          <div className="max-w-4xl mx-auto relative group">
            <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-white/40 w-8 h-8 group-focus-within:text-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Que recherchez-vous aujourd'hui ? (ex: Plastique PET, Broyeur, Collecte...)"
              className="w-full bg-white/10 border-2 border-white/20 pl-20 pr-8 py-8 rounded-[3rem] text-2xl focus:outline-none focus:border-accent focus:bg-white focus:text-primary transition-all backdrop-blur-md shadow-deep placeholder:text-white/40"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
        </div>
      </section>

      <div className="container mx-auto px-6 pt-16">
        <div className="flex flex-col lg:flex-row gap-16">
          {/* Sidebar Filters */}
          <aside className={`lg:w-80 space-y-12 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
             <div className="sticky top-32 space-y-12">
                <div className="flex items-center justify-between border-b border-border/50 pb-6">
                  <h3 className="text-2xl font-black text-primary uppercase tracking-tighter flex items-center gap-3">
                    <SlidersHorizontal className="w-6 h-6 text-accent" />
                    Filtres
                  </h3>
                    <button 
                      onClick={() => setFilters({ search: '', category: '', subCategory: '', city: '', condition: '', priceRange: [0, 10000000] })}
                      className="text-xs font-black uppercase tracking-widest text-foreground/30 hover:text-accent transition-colors"
                    >
                      Réinitialiser
                    </button>

                </div>
                
                <MarketplaceFilters 
                  categories={categories} 
                  onFilterChange={setFilters} 
                  variant="sidebar"
                />
             </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 space-y-12">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10">
              <div className="flex items-center space-x-4">
                <span className="text-2xl font-black text-primary leading-none">{listings.length}</span>
                <div className="space-y-1">
                  <p className="text-sm font-black uppercase tracking-widest text-primary/40 leading-none">Résultats</p>
                  <p className="text-xs font-bold text-foreground/30">{filters.search ? `"${filters.search}"` : 'Toutes les offres'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="flex bg-white p-1.5 rounded-2xl shadow-soft border border-border/50">
                  <button 
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-deep' : 'text-primary/40 hover:text-primary'}`}
                  >
                    <Grid3X3 className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={() => setViewMode('list')}
                    className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-primary text-white shadow-deep' : 'text-primary/40 hover:text-primary'}`}
                  >
                    <List className="w-6 h-6" />
                  </button>
                </div>
                
                <button 
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className="lg:hidden btn-primary flex items-center gap-2"
                >
                  <SlidersHorizontal className="w-5 h-5" />
                  <span>Filtres</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-40 space-y-8">
                <div className="relative">
                  <Loader2 className="w-20 h-20 text-accent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-primary rounded-full animate-pulse" />
                  </div>
                </div>
                <p className="text-2xl font-black text-primary animate-pulse uppercase tracking-[0.2em]">Synchronisation des flux...</p>
              </div>
            ) : listings.length > 0 ? (
              <motion.div 
                layout
                className={`grid gap-12 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}
              >
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} viewMode={viewMode} />
                ))}
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center py-40 space-y-10 bg-primary/5 rounded-[5rem] border-4 border-dashed border-primary/10">
                <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center border-2 border-primary/20">
                  <PackageSearch className="w-16 h-16 text-primary opacity-30" />
                </div>
                <div className="text-center space-y-4 max-w-md">
                  <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Gisement Épuisé</h3>
                  <p className="text-lg text-foreground/50 font-medium leading-relaxed">Nous n'avons trouvé aucune ressource correspondant à vos critères de recherche actuels.</p>
                </div>
                  <button 
                    onClick={() => setFilters({ search: '', category: '', subCategory: '', city: '', condition: '', priceRange: [0, 10000000] })}
                    className="bg-primary text-white px-12 py-6 rounded-3xl text-xl font-black shadow-deep hover:bg-accent transition-all active:scale-95 flex items-center gap-4"
                  >
                    <FilterX className="w-6 h-6" />
                    <span>Réinitialiser les filtres</span>
                  </button>

              </div>
            )}
          </main>
        </div>
      </div>

      {/* Floating Action Button for Sellers */}
      {(!user || profile?.role !== 'buyer') && (
        <Link 
          href={user ? "/dashboard/ads/new" : "/register"} 
          className="fixed bottom-12 right-12 bg-accent text-white p-8 rounded-[3rem] shadow-deep hover:scale-110 transition-all group z-50 flex items-center gap-4"
        >
          <div className="space-y-0 text-right group-hover:block hidden">
            <p className="text-xs font-black uppercase tracking-widest leading-none">Vous vendez ?</p>
            <p className="text-xl font-black leading-none">Poster une offre</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
             <PackageSearch className="w-8 h-8 text-white" />
          </div>
        </Link>
      )}
    </div>
  )
}
