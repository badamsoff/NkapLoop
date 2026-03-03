'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Listing, Category, SubCategory } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, Search, Filter, MoreVertical, Edit2, 
  Trash2, Eye, Package, LayoutGrid, List,
  Loader2, X, CheckCircle2, AlertCircle, 
  ChevronRight, ArrowRight, MapPin, Recycle,
  Upload, Info, ShieldCheck
} from 'lucide-react'
import Link from 'next/link'

export default function AdsManagementPage() {
    const [listings, setListings] = useState<Listing[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [subCategories, setSubCategories] = useState<SubCategory[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
    const [isVerified, setIsVerified] = useState(false)
    const [userRole, setUserRole] = useState<string | null>(null)
    const [checkingVerification, setCheckingVerification] = useState(true)
    const router = useRouter()

  
  // Form State
  const [formLoading, setFormLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    sub_category_id: '',
    price: '',
    quantity: '',
    unit: 'Tonne',
    city: 'Douala',
    is_negotiable: true,
    frequency: 'onetime' as 'onetime' | 'regular'
  })

  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

      async function fetchData() {
        setLoading(true)
        setCheckingVerification(true)
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const [
            { data: listData },
            { data: catData },
            { data: profileData }
          ] = await Promise.all([
            supabase.from('listings').select(`*, categories(*), sub_categories:sub_category_id(*)`).eq('seller_id', user.id).order('created_at', { ascending: false }),
            supabase.from('categories').select('*').order('name'),
            supabase.from('profiles').select('is_verified, role').eq('id', user.id).single()
          ])
    
          if (listData) setListings(listData as any)
          if (catData) setCategories(catData as any)
          if (profileData) {
            setUserRole(profileData.role)
            if (profileData.role === 'buyer') {
                router.push('/dashboard')
                return
            }
            setIsVerified(profileData.is_verified || profileData.role === 'admin')
          }
        }
        setLoading(false)
        setCheckingVerification(false)
      }


  useEffect(() => {
    async function fetchSubs() {
      if (formData.category_id) {
        const { data } = await supabase.from('sub_categories').select('*').eq('category_id', formData.category_id)
        if (data) setSubCategories(data as any)
      } else {
        setSubCategories([])
      }
    }
    fetchSubs()
  }, [formData.category_id])

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette annonce ?')) {
      const { error } = await supabase.from('listings').delete().eq('id', id)
      if (!error) {
        setListings(listings.filter(l => l.id !== id))
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase.from('listings').insert({
      ...formData,
      seller_id: user.id,
      price: formData.price ? Number(formData.price) : null,
      quantity: Number(formData.quantity),
      images: ['https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800'], // Default image for MVP
      status: 'available',
      impact_co2_kg: Number(formData.quantity) * 50 // Mock impact calculation
    }).select().single()

    if (!error) {
      setIsModalOpen(false)
      setFormData({
        title: '',
        description: '',
        category_id: '',
        sub_category_id: '',
        price: '',
        quantity: '',
        unit: 'Tonne',
        city: 'Douala',
        is_negotiable: true,
        frequency: 'onetime'
      })
      fetchData()
    } else {
      alert(error.message)
    }
    setFormLoading(false)
  }

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Gestion des <span className="text-accent italic">Stocks</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Inventaire temps réel et publications Marketplace.</p>
        </div>
        <div className="flex items-center space-x-4">
          {isVerified && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-primary text-secondary px-10 py-5 rounded-[2rem] font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center space-x-3 group uppercase tracking-widest text-xs"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              <span>Nouvelle Publication</span>
            </button>
          )}
        </div>
      </section>

      {/* Control Bar */}
      <section className="bg-white p-6 rounded-[3rem] border-2 border-border shadow-soft flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Rechercher dans mes stocks..." 
            className="w-full bg-primary/5 border-2 border-transparent focus:border-primary pl-16 pr-6 py-4 rounded-2xl focus:outline-none focus:bg-white transition-all font-bold text-primary"
          />
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex bg-primary/5 p-1 rounded-2xl border border-primary/10">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white shadow-soft text-primary' : 'text-primary/40 hover:text-primary'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white shadow-soft text-primary' : 'text-primary/40 hover:text-primary'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
          
          <button className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-primary/60 hover:text-primary transition-colors px-6 py-4 border-2 border-border rounded-2xl bg-white shadow-soft">
            <Filter className="w-4 h-4" />
            <span>Trier par Date</span>
          </button>
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-40 space-y-6">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Récupération des stocks...</p>
        </div>
      ) : listings.length > 0 ? (
        <div className={`grid gap-8 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
          {listings.map((listing) => (
            <motion.div 
              key={listing.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`bg-white rounded-[3.5rem] border-2 border-border shadow-soft overflow-hidden group hover:shadow-deep transition-all duration-500 ${viewMode === 'list' ? 'flex flex-col md:flex-row' : ''}`}
            >
              <div className={`relative ${viewMode === 'list' ? 'md:w-96' : 'aspect-video'} overflow-hidden`}>
                <img 
                  src={listing.images[0] || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800'} 
                  alt={listing.title} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-6 left-6">
                  <div className={`text-white px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-deep ${listing.status === 'available' ? 'bg-emerald-500' : 'bg-primary'}`}>
                    {listing.status}
                  </div>
                </div>
              </div>

              <div className="p-10 flex-grow flex flex-col justify-between space-y-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-accent flex items-center gap-2">
                       <Recycle className="w-3 h-3" />
                       <span>{listing.categories?.name}</span>
                    </span>
                    <h3 className="text-2xl font-black text-primary group-hover:text-accent transition-colors line-clamp-1 leading-tight uppercase tracking-tighter">{listing.title}</h3>
                  </div>
                  <div className="flex space-x-2">
                    <button className="p-3 text-primary/40 hover:text-primary hover:bg-primary/5 rounded-2xl transition-all"><Edit2 className="w-5 h-5" /></button>
                    <button onClick={() => handleDelete(listing.id)} className="p-3 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 bg-primary/5 p-6 rounded-3xl border border-primary/10">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Localisation</p>
                      <div className="flex items-center space-x-2 font-bold text-primary">
                        <MapPin className="w-4 h-4 text-accent" />
                        <span>{listing.city}</span>
                      </div>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Stock Actuel</p>
                      <div className="flex items-center space-x-2 font-bold text-primary">
                        <Package className="w-4 h-4 text-accent" />
                        <span>{listing.quantity} {listing.unit}</span>
                      </div>
                   </div>
                </div>

                <div className="pt-8 border-t border-border flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary/40">Valorisation Estimée</p>
                    <p className="text-2xl font-black text-primary">{listing.price?.toLocaleString() || '---'} <span className="text-sm opacity-40">FCFA</span></p>
                  </div>
                  <Link href={`/marketplace/${listing.id}`} className="bg-primary text-secondary p-4 rounded-2xl hover:bg-accent hover:text-white transition-all shadow-soft active:scale-95">
                    <Eye className="w-6 h-6" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-primary/5 border-2 border-dashed border-primary/10 rounded-[4.5rem] p-32 text-center space-y-10 shadow-inner">
          <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center mx-auto shadow-soft border border-primary/10">
            <Recycle className="w-12 h-12 text-primary opacity-20" />
          </div>
          <div className="space-y-4">
            <h3 className="text-4xl font-black text-primary uppercase tracking-tighter leading-none">Votre Stock est Vide</h3>
            <p className="text-xl text-foreground/40 font-medium max-w-lg mx-auto leading-relaxed">Publiez vos premières matières recyclables ou services pour commencer à générer de l'impact.</p>
          </div>
          <div className="pt-8">
            {isVerified ? (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-primary text-secondary px-12 py-6 rounded-[2rem] text-xl font-black uppercase tracking-widest shadow-deep hover:bg-accent hover:text-white transition-all group active:scale-95"
              >
                <span>Créer mon premier listing</span>
              </button>
            ) : (
              <Link 
                href="/dashboard/profile"
                className="bg-accent text-white px-12 py-6 rounded-[2rem] text-xl font-black uppercase tracking-widest shadow-deep hover:bg-primary hover:text-secondary transition-all group active:scale-95"
              >
                Demander ma vérification
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Modal for Creation */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-primary/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[4rem] shadow-deep overflow-hidden flex flex-col border-4 border-white"
            >
              {/* Modal Header */}
              <div className="p-10 border-b border-border bg-primary/5 flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-3xl font-black text-primary tracking-tighter uppercase leading-none">Nouvelle Publication</h3>
                  <p className="text-xs font-black uppercase tracking-widest text-primary/40">Valorisation & Economie Circulaire</p>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-4 bg-white rounded-3xl text-primary hover:bg-red-50 hover:text-red-500 transition-all shadow-soft">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit} className="p-12 overflow-y-auto no-scrollbar space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Titre de l'annonce</label>
                      <input 
                        required
                        type="text" 
                        placeholder="Ex: Lot de PET clair compressé" 
                        className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                        value={formData.title}
                        onChange={e => setFormData({...formData, title: e.target.value})}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Catégorie</label>
                        <select 
                          required
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                          value={formData.category_id}
                          onChange={e => setFormData({...formData, category_id: e.target.value})}
                        >
                          <option value="">Sélectionner</option>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Sous-catégorie</label>
                        <select 
                          required
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary disabled:opacity-40"
                          value={formData.sub_category_id}
                          onChange={e => setFormData({...formData, sub_category_id: e.target.value})}
                          disabled={!formData.category_id}
                        >
                          <option value="">Sélectionner</option>
                          {subCategories.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Quantité</label>
                        <input 
                          required
                          type="number" 
                          placeholder="Ex: 500" 
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                          value={formData.quantity}
                          onChange={e => setFormData({...formData, quantity: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Unité</label>
                        <select 
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                          value={formData.unit}
                          onChange={e => setFormData({...formData, unit: e.target.value})}
                        >
                          <option>Tonne</option>
                          <option>Kg</option>
                          <option>Unité</option>
                          <option>Mètre Cube</option>
                          <option>Litre</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Description complète</label>
                      <textarea 
                        required
                        rows={5}
                        placeholder="Précisez la qualité, le conditionnement, etc." 
                        className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary resize-none"
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Prix (FCFA)</label>
                        <input 
                          type="number" 
                          placeholder="Ex: 150000" 
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                          value={formData.price}
                          onChange={e => setFormData({...formData, price: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 ml-2">Ville</label>
                        <select 
                          className="w-full bg-primary/5 border-2 border-transparent focus:border-primary px-6 py-4 rounded-2xl focus:outline-none transition-all font-bold text-primary"
                          value={formData.city}
                          onChange={e => setFormData({...formData, city: e.target.value})}
                        >
                          <option>Douala</option>
                          <option>Yaoundé</option>
                          <option>Bafoussam</option>
                          <option>Garoua</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Upload Section Placeholder */}
                <div className="bg-primary/5 border-2 border-dashed border-primary/20 rounded-[2.5rem] p-12 text-center space-y-4">
                   <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-soft text-primary/40">
                      <Upload className="w-8 h-8" />
                   </div>
                   <div className="space-y-1">
                      <p className="text-sm font-black uppercase tracking-widest text-primary">Photos de la ressource</p>
                      <p className="text-xs font-bold text-primary/40">Format JPG/PNG, Max 5 Mo par photo. (Simulation pour MVP)</p>
                   </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-6 border-t border-border/50">
                   <div className="flex items-center space-x-3 text-primary/60">
                      <ShieldCheck className="w-5 h-5 text-accent" />
                      <span className="text-xs font-bold leading-relaxed">Cette annonce sera auditée avant d'être mise en avant sur la Marketplace.</span>
                   </div>
                   <div className="flex items-center gap-4 w-full md:w-auto">
                      <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="flex-grow md:flex-none px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-widest text-primary/40 hover:text-red-500 transition-colors"
                      >
                        Annuler
                      </button>
                      <button 
                        disabled={formLoading}
                        className="flex-grow md:flex-none px-12 py-5 bg-primary text-secondary rounded-2xl text-xs font-black uppercase tracking-widest shadow-deep hover:bg-accent hover:text-white transition-all disabled:opacity-50"
                      >
                        {formLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Publier Maintenant'}
                      </button>
                   </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
