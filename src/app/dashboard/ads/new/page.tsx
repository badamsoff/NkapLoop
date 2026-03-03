'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { 
  Package, Plus, ArrowLeft, Camera, Loader2, 
  Leaf, Info, CheckCircle2, AlertCircle, X,
    MapPin, Tag, Landmark, Scale, Recycle, RefreshCcw, ShieldAlert
  } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Category, SubCategory } from '@/lib/types'
import Link from 'next/link'

export default function NewAdPage() {
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [subCategories, setSubCategories] = useState<SubCategory[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    sub_category_id: '',
    quantity: '',
    unit: 'Tonne',
    price: '',
    is_negotiable: true,
    city: 'Douala',
    frequency: 'onetime',
    condition: 'new',
    availability: 'immediate',
    impact_co2_kg: '0',
    images: [] as string[]
  })
  const [error, setError] = useState<string | null>(null)
  
    const [isVerified, setIsVerified] = useState<boolean | null>(null)
    const [userRole, setUserRole] = useState<string | null>(null)
    const [checkingVerification, setCheckingVerification] = useState(true)
    
    const router = useRouter()
    const supabase = createClient()
  
    useEffect(() => {
      async function checkUserVerification() {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push('/login')
          return
        }
  
        const { data } = await supabase
          .from('profiles')
          .select('is_verified, role')
          .eq('id', user.id)
          .single()
        
        if (data) {
          setUserRole(data.role)
          setIsVerified((data.role !== 'buyer' && data.is_verified) || data.role === 'admin')
        }
        setCheckingVerification(false)
      }
      checkUserVerification()
    }, [])

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*').order('name')
      if (data) setCategories(data)
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    async function fetchSubCategories() {
      if (!selectedCategory) {
        setSubCategories([])
        return
      }
      const { data } = await supabase.from('sub_categories').select('*').eq('category_id', selectedCategory).order('name')
      if (data) setSubCategories(data)
    }
    fetchSubCategories()
  }, [selectedCategory])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { error: insertError } = await supabase.from('listings').insert({
      ...formData,
      seller_id: user.id,
      images: ["https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800"], // Simulate for now
      status: 'available'
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      router.push('/dashboard/ads')
      router.refresh()
    }
  }

  if (checkingVerification) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Vérification de vos accès...</p>
      </div>
    )
  }

  if (!isVerified) {
    return (
      <div className="max-w-3xl mx-auto py-20">
        <div className="bg-white p-12 rounded-[3.5rem] border-2 border-dashed border-border text-center space-y-8">
          <div className="w-24 h-24 bg-amber-50 rounded-[2.5rem] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-12 h-12 text-amber-500" />
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-primary uppercase tracking-tighter">Accès Restreint</h2>
            <p className="text-xl text-foreground/50 font-medium max-w-lg mx-auto leading-relaxed">
              {userRole === 'buyer' 
                ? "En tant qu'Acheteur, vous ne pouvez pas publier d'annonces. Pour vendre vos ressources, vous devez modifier votre type de compte ou en créer un nouveau en tant que Vendeur."
                : "Pour devenir vendeur ou prestataire et publier des annonces, votre profil doit être vérifié par notre équipe."
              }
            </p>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link 
              href="/dashboard/profile"
              className="w-full sm:w-auto bg-primary text-secondary px-10 py-5 rounded-[1.5rem] font-black uppercase tracking-widest text-xs shadow-deep hover:bg-accent hover:text-white transition-all"
            >
              {userRole === 'buyer' ? "Gérer mon profil" : "Aller sur mon profil pour se vérifier"}
            </Link>
            <Link 
              href="/dashboard"
              className="text-sm font-black text-primary/40 hover:text-primary uppercase tracking-widest transition-colors"
            >
              Retour au tableau de bord
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-32">
      <Link href="/dashboard/ads" className="inline-flex items-center space-x-3 text-sm font-black uppercase tracking-widest text-primary/40 hover:text-primary transition-colors">
        <ArrowLeft className="w-5 h-5" />
        <span>Retour à mes annonces</span>
      </Link>

      <div className="space-y-4">
        <h1 className="text-5xl font-black text-primary tracking-tighter uppercase leading-none">Nouvelle <span className="text-accent italic">Annonce</span></h1>
        <p className="text-xl text-foreground/50 font-medium">Proposez vos ressources à la marketplace circulaire.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Basic Info */}
        <section className="bg-white p-12 rounded-[3.5rem] border border-border shadow-soft space-y-10">
          <div className="flex items-center space-x-4 border-b border-border pb-8">
            <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
              <Info className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Informations de base</h3>
          </div>

          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Titre de l'annonce</label>
              <input 
                type="text" 
                required
                placeholder="Ex: 500kg de Plastique PET compressé"
                className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Catégorie</label>
                <div className="relative group">
                  <Tag className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <select 
                    required
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft appearance-none"
                    value={selectedCategory}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value)
                      setFormData({ ...formData, category_id: e.target.value, sub_category_id: '' })
                    }}
                  >
                    <option value="">Sélectionner</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Sous-catégorie</label>
                <div className="relative group">
                  <Package className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <select 
                    required
                    disabled={!selectedCategory}
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft appearance-none disabled:bg-gray-50"
                    value={formData.sub_category_id}
                    onChange={(e) => setFormData({ ...formData, sub_category_id: e.target.value })}
                  >
                    <option value="">Sélectionner</option>
                    {subCategories.map(sc => (
                      <option key={sc.id} value={sc.id}>{sc.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">État de la ressource</label>
                  <select 
                    className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft appearance-none"
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                  >
                    <option value="new">Neuf / Vierge</option>
                    <option value="used_good">Très bon état</option>
                    <option value="used_fair">État correct</option>
                    <option value="to_repair">À reconditionner / Déchet brut</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Disponibilité</label>
                  <select 
                    className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft appearance-none"
                    value={formData.availability}
                    onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                  >
                    <option value="immediate">Disponible immédiatement</option>
                    <option value="preorder">Sur commande / Pré-commande</option>
                    <option value="on_request">Sur devis / Consultation</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Description</label>

              <textarea 
                required
                rows={5}
                placeholder="Détaillez l'état, la qualité et les spécificités techniques..."
                className="w-full bg-white border-2 border-border/50 px-8 py-6 rounded-[2.5rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>
        </section>

        {/* Quantity & Price */}
        <section className="bg-white p-12 rounded-[3.5rem] border border-border shadow-soft space-y-10">
          <div className="flex items-center space-x-4 border-b border-border pb-8">
            <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
              <Scale className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Volume & Prix</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Quantité</label>
                  <input 
                    type="number" 
                    required
                    step="0.01"
                    className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Unité</label>
                  <select 
                    className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft appearance-none"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    <option value="Tonne">Tonne</option>
                    <option value="Kg">Kg</option>
                    <option value="Unité">Unité</option>
                    <option value="M3">M3</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Prix (FCFA)</label>
                <div className="relative group">
                  <Landmark className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="number" 
                    required
                    placeholder="0 pour gratuit"
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Ville</label>
                <div className="relative group">
                  <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <select 
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary shadow-soft appearance-none"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  >
                    <option value="Douala">Douala</option>
                    <option value="Yaoundé">Yaoundé</option>
                    <option value="Garoua">Garoua</option>
                    <option value="Bafoussam">Bafoussam</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-6 pt-2">
                <button 
                  type="button"
                  onClick={() => setFormData({ ...formData, is_negotiable: !formData.is_negotiable })}
                  className={`w-14 h-8 rounded-full transition-all relative ${formData.is_negotiable ? 'bg-primary' : 'bg-gray-200'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${formData.is_negotiable ? 'left-7' : 'left-1'}`} />
                </button>
                <span className="text-lg font-bold text-primary uppercase tracking-widest text-xs">Prix Négociable</span>
              </div>
            </div>
          </div>
        </section>

        {/* Impact & Photos */}
        <section className="bg-primary text-white p-16 rounded-[4.5rem] relative overflow-hidden group shadow-deep">
          <div className="absolute top-0 right-0 p-16 opacity-5 -z-0">
            <Leaf className="w-64 h-64 text-accent" />
          </div>
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl font-black uppercase tracking-tighter leading-none">Estimation <span className="text-accent">Impact</span></h2>
              <p className="text-xl text-white/60 font-medium">Calculez l'équivalent CO₂ économisé en valorisant cette ressource.</p>
              
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-black uppercase tracking-widest text-white/40 ml-2">Économie CO₂ (Kg)</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/10 border-2 border-white/20 px-8 py-5 rounded-[2rem] text-2xl font-black focus:outline-none focus:border-accent transition-all"
                    value={formData.impact_co2_kg}
                    onChange={(e) => setFormData({ ...formData, impact_co2_kg: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-4 bg-white/10 p-6 rounded-2xl border border-white/10">
                  <Recycle className="w-8 h-8 text-accent" />
                  <p className="text-sm font-medium">Ce volume équivaut à environ <span className="font-black text-accent">{Math.round(Number(formData.impact_co2_kg) / 2.5)} arbres</span> plantés.</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <div className="border-4 border-dashed border-white/20 rounded-[3rem] p-12 text-center space-y-6 hover:bg-white/5 transition-all cursor-pointer group">
                <div className="w-20 h-20 bg-accent rounded-[1.5rem] flex items-center justify-center mx-auto shadow-deep group-hover:scale-110 transition-transform">
                  <Camera className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-black uppercase tracking-tighter">Ajouter des photos</p>
                  <p className="text-sm text-white/40 font-medium">Format JPG/PNG • Max 5MB</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-start space-x-4 text-red-600">
            <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <p className="text-lg font-bold">{error}</p>
          </div>
        )}

        <div className="pt-8 flex items-center gap-6">
          <button 
            type="submit" 
            disabled={loading}
            className="flex-grow bg-primary text-secondary py-8 rounded-[2.5rem] text-2xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-6 group disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <>
                <span>Publier l'annonce</span>
                <CheckCircle2 className="w-8 h-8 group-hover:scale-110 transition-transform" />
              </>
            )}
          </button>
          <Link 
            href="/dashboard/ads" 
            className="px-12 py-8 bg-white border-2 border-border rounded-[2.5rem] text-xl font-black text-primary hover:bg-red-50 hover:text-red-500 hover:border-red-500 transition-all"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}
