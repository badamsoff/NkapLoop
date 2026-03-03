'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { 
  Plus, Image as ImageIcon, MapPin, 
  Trash2, Loader2, ArrowLeft, 
  CheckCircle2, Info, Info as AlertCircle,
  Package, DollarSign, TextQuote,
  Layers, Ruler, Clock
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Category } from '@/lib/types'

export default function CreateListingPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [fetchingCategories, setFetchingCategories] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    quantity: '',
    unit: 'kg',
    price: '',
    is_negotiable: false,
    city: 'Douala',
    images: [] as string[],
    frequency: 'onetime' as 'onetime' | 'regular',
  })

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function fetchCategories() {
      const { data, error } = await supabase.from('categories').select('*')
      if (data) setCategories(data)
      setFetchingCategories(false)
    }
    fetchCategories()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setError("Vous devez être connecté pour publier une annonce.")
      setLoading(false)
      return
    }

    const { error: insertError } = await supabase.from('listings').insert({
      seller_id: user.id,
      category_id: formData.category_id,
      title: formData.title,
      description: formData.description,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit,
      price: formData.price ? parseFloat(formData.price) : null,
      is_negotiable: formData.is_negotiable,
      city: formData.city,
      images: formData.images,
      frequency: formData.frequency,
      status: 'available'
    })

    if (insertError) {
      setError(insertError.message)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
      setTimeout(() => router.push('/marketplace'), 2000)
    }
  }

  const addImage = () => {
    const url = prompt("Entrez l'URL de l'image (Simulation pour MVP)")
    if (url) {
      setFormData({ ...formData, images: [...formData.images, url] })
    }
  }

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    })
  }

  if (success) {
    return (
      <div className="container mx-auto px-6 min-h-[70vh] flex flex-col items-center justify-center space-y-8">
        <motion.div 
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-accent text-white rounded-[2rem] flex items-center justify-center shadow-deep"
        >
          <CheckCircle2 className="w-12 h-12" />
        </motion.div>
        <h1 className="text-4xl font-black text-primary uppercase tracking-tighter text-center">Annonce Publiée !</h1>
        <p className="text-xl text-foreground/50 text-center max-w-md">Votre annonce est maintenant visible sur la marketplace. Redirection en cours...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 max-w-4xl space-y-12">
      <Link href="/marketplace" className="inline-flex items-center space-x-2 text-primary/60 hover:text-primary transition-colors font-bold uppercase tracking-widest text-sm group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Retour à la Marketplace</span>
      </Link>

      <div className="space-y-4">
        <h1 className="text-5xl md:text-6xl font-black text-primary tracking-tighter uppercase leading-none">
          Publier une <span className="text-accent italic">Annonce</span>
        </h1>
        <p className="text-xl text-foreground/50 font-medium">Partagez vos ressources et contribuez à l'économie circulaire.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-12">
        {/* Section: Photos */}
        <section className="space-y-6">
          <div className="flex items-center space-x-4 border-b border-border pb-4">
            <ImageIcon className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-black uppercase tracking-widest text-primary">Photos de l'article</h3>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {formData.images.map((img, i) => (
              <div key={i} className="relative aspect-square rounded-3xl overflow-hidden border-2 border-border group">
                <img src={img} alt="Aperçu" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <button 
              type="button"
              onClick={addImage}
              className="aspect-square rounded-3xl border-2 border-dashed border-border flex flex-col items-center justify-center space-y-2 text-foreground/40 hover:border-primary hover:text-primary transition-all bg-primary/5 group"
            >
              <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-widest">Ajouter</span>
            </button>
          </div>
          <p className="text-sm text-foreground/40 font-medium flex items-center space-x-2">
            <AlertCircle className="w-4 h-4" />
            <span>Ajoutez au moins une photo claire de votre produit ou service.</span>
          </p>
        </section>

        {/* Section: Infos de base */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <TextQuote className="w-4 h-4" />
                <span>Titre de l'annonce</span>
              </label>
              <input 
                type="text" 
                required
                placeholder="Ex: 500kg de Plastique PET broyé"
                className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <Layers className="w-4 h-4" />
                <span>Catégorie</span>
              </label>
              <select 
                required
                className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft appearance-none"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name} ({cat.type})</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <Info className="w-4 h-4" />
                <span>Description détaillée</span>
              </label>
              <textarea 
                required
                rows={5}
                placeholder="Décrivez l'état, la provenance et les spécificités..."
                className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                  <Package className="w-4 h-4" />
                  <span>Quantité</span>
                </label>
                <input 
                  type="number" 
                  required
                  placeholder="500"
                  className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                  <Ruler className="w-4 h-4" />
                  <span>Unité</span>
                </label>
                <select 
                  className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft appearance-none"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                >
                  <option value="kg">kg</option>
                  <option value="tonnes">tonnes</option>
                  <option value="unités">unités</option>
                  <option value="m³">m³</option>
                  <option value="L">Litres</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <DollarSign className="w-4 h-4" />
                <span>Prix (FCFA)</span>
              </label>
              <div className="relative">
                <input 
                  type="number" 
                  placeholder="Laisser vide si négociable"
                  className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
                <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center space-x-3">
                  <div className="w-px h-6 bg-border" />
                  <label className="flex items-center space-x-2 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 accent-primary"
                      checked={formData.is_negotiable}
                      onChange={(e) => setFormData({ ...formData, is_negotiable: e.target.checked })}
                    />
                    <span className="text-xs font-black uppercase tracking-widest text-primary">Négociable</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Ville</span>
              </label>
              <select 
                className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft appearance-none"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              >
                <option value="Douala">Douala</option>
                <option value="Yaoundé">Yaoundé</option>
                <option value="Garoua">Garoua</option>
                <option value="Bafoussam">Bafoussam</option>
                <option value="Bamenda">Bamenda</option>
                <option value="Kribi">Kribi</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2 flex items-center space-x-2">
                <Clock className="w-4 h-4" />
                <span>Fréquence de disponibilité</span>
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  type="button"
                  onClick={() => setFormData({ ...formData, frequency: 'onetime' })}
                  className={`py-4 rounded-2xl font-bold uppercase tracking-widest text-sm transition-all border-2 ${formData.frequency === 'onetime' ? 'bg-primary text-white border-primary shadow-soft' : 'bg-white text-primary/40 border-border/50 hover:border-primary/20'}`}
                >
                  Ponctuel
                </button>
                <button 
                  type="button"
                  onClick={() => setFormData({ ...formData, frequency: 'regular' })}
                  className={`py-4 rounded-2xl font-bold uppercase tracking-widest text-sm transition-all border-2 ${formData.frequency === 'regular' ? 'bg-primary text-white border-primary shadow-soft' : 'bg-white text-primary/40 border-border/50 hover:border-primary/20'}`}
                >
                  Régulier
                </button>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem] flex items-start space-x-4 text-red-600">
            <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
            <p className="text-lg font-bold">{error}</p>
          </div>
        )}

        <div className="pt-8 flex flex-col items-center">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full max-w-md bg-primary text-secondary py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4 group"
          >
            {loading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Publication en cours...</span>
              </>
            ) : (
              <>
                <span>Publier l'annonce</span>
                <CheckCircle2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
              </>
            )}
          </button>
          <p className="mt-6 text-sm text-foreground/40 font-medium">Votre annonce sera examinée par notre équipe avant publication (optionnel).</p>
        </div>
      </form>
    </div>
  )
}
