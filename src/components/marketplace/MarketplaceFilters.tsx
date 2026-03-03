'use client'

import { Search, MapPin, Filter, X, ChevronDown, Tag, Map, Coins, ListChecks, Activity } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

interface FiltersProps {
  categories: any[]
  onFilterChange: (filters: any) => void
  variant?: 'horizontal' | 'sidebar'
}

export default function MarketplaceFilters({ categories, onFilterChange, variant = 'horizontal' }: FiltersProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedSubCategory, setSelectedSubCategory] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedCondition, setSelectedCondition] = useState('')
  const [priceRange, setPriceRange] = useState([0, 10000000])
  const [subCategories, setSubCategories] = useState<any[]>([])

  const supabase = createClient()

  useEffect(() => {
    onFilterChange({ 
      search, 
      category: selectedCategory, 
      subCategory: selectedSubCategory,
      city: selectedCity, 
      condition: selectedCondition,
      priceRange 
    })
  }, [search, selectedCategory, selectedSubCategory, selectedCity, selectedCondition, priceRange])

  useEffect(() => {
    async function fetchSubCategories() {
      if (selectedCategory) {
        const { data } = await supabase
          .from('sub_categories')
          .select('*')
          .eq('category_id', selectedCategory)
        if (data) setSubCategories(data)
      } else {
        setSubCategories([])
        setSelectedSubCategory('')
      }
    }
    fetchSubCategories()
  }, [selectedCategory])

  const cities = ['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda', 'Kribi']

  if (variant === 'sidebar') {
    return (
      <div className="space-y-12">
        {/* Categories Section */}
        <div className="space-y-6">
          <h4 className="text-sm font-black uppercase tracking-[0.2em] text-primary/40 flex items-center gap-3">
             <Tag className="w-4 h-4" />
             Catégories
          </h4>
          <div className="space-y-2">
            <button 
              onClick={() => setSelectedCategory('')}
              className={`w-full text-left px-6 py-4 rounded-2xl text-lg font-black uppercase tracking-tighter transition-all ${!selectedCategory ? 'bg-primary text-white shadow-deep' : 'text-primary/40 hover:bg-primary/5 hover:text-primary'}`}
            >
              Tous les types
            </button>
            {categories.map((cat) => (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full text-left px-6 py-4 rounded-2xl text-lg font-black uppercase tracking-tighter transition-all ${selectedCategory === cat.id ? 'bg-primary text-white shadow-deep' : 'text-primary/40 hover:bg-primary/5 hover:text-primary'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sub-Categories Section */}
        {selectedCategory && (
          <div className="space-y-6">
            <h4 className="text-sm font-black uppercase tracking-[0.2em] text-primary/40 flex items-center gap-3">
               <ListChecks className="w-4 h-4" />
               Préciser le flux
            </h4>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => setSelectedSubCategory('')}
                className={`px-6 py-3 rounded-xl text-sm font-black uppercase tracking-widest text-left transition-all ${!selectedSubCategory ? 'bg-accent text-white shadow-soft' : 'bg-primary/5 text-primary/40 hover:bg-primary/10 hover:text-primary'}`}
              >
                Tout {categories.find(c => c.id === selectedCategory)?.name}
              </button>
              {subCategories.map((sub) => (
                <button 
                  key={sub.id}
                  onClick={() => setSelectedSubCategory(sub.id)}
                  className={`px-6 py-3 rounded-xl text-sm font-black uppercase tracking-widest text-left transition-all ${selectedSubCategory === sub.id ? 'bg-accent text-white shadow-soft' : 'bg-primary/5 text-primary/40 hover:bg-primary/10 hover:text-primary'}`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Cities Section */}
        <div className="space-y-6">
          <h4 className="text-sm font-black uppercase tracking-[0.2em] text-primary/40 flex items-center gap-3">
             <Map className="w-4 h-4" />
             Secteur Géographique
          </h4>
          <div className="grid grid-cols-2 gap-3">
             {cities.map((city) => (
               <button 
                key={city}
                onClick={() => setSelectedCity(selectedCity === city ? '' : city)}
                className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all border-2 ${selectedCity === city ? 'bg-primary text-white border-primary shadow-soft' : 'bg-white border-border/50 text-primary/40 hover:border-primary/20'}`}
               >
                 {city}
               </button>
             ))}
          </div>
        </div>

        {/* Condition Section */}
        <div className="space-y-6">
          <h4 className="text-sm font-black uppercase tracking-[0.2em] text-primary/40 flex items-center gap-3">
             <Activity className="w-4 h-4" />
             État de la ressource
          </h4>
          <div className="space-y-2">
            {[
              { id: 'new', label: 'Neuf / Vierge' },
              { id: 'used_good', label: 'Très bon état' },
              { id: 'used_fair', label: 'État correct' },
              { id: 'to_repair', label: 'À reconditionner' }
            ].map((cond) => (
              <button 
                key={cond.id}
                onClick={() => setSelectedCondition(selectedCondition === cond.id ? '' : cond.id)}
                className={`w-full text-left px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCondition === cond.id ? 'bg-accent text-white shadow-soft' : 'bg-primary/5 text-primary/40 hover:bg-primary/10 hover:text-primary'}`}
              >
                {cond.label}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-6">
          <h4 className="text-sm font-black uppercase tracking-[0.2em] text-primary/40 flex items-center gap-3">
             <Coins className="w-4 h-4" />
             Budget (FCFA)
          </h4>
          <div className="space-y-4">
             <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  placeholder="Min"
                  className="w-full bg-primary/5 border border-primary/10 px-4 py-4 rounded-xl font-bold text-primary focus:outline-none focus:bg-white focus:border-primary transition-all text-sm"
                  value={priceRange[0] || ''}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                />
                <span className="text-primary/20 font-bold">-</span>
                <input 
                  type="number" 
                  placeholder="Max"
                  className="w-full bg-primary/5 border border-primary/10 px-4 py-4 rounded-xl font-bold text-primary focus:outline-none focus:bg-white focus:border-primary transition-all text-sm"
                  value={priceRange[1] === 10000000 ? '' : priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                />
             </div>
          </div>
        </div>
      </div>
    )
  }

  // Horizontal variant (legacy / search focused)
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="relative group/select">
          <Filter className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <select 
            className="w-full appearance-none bg-white border-2 border-border/50 pl-12 pr-12 py-4 rounded-2xl focus:outline-none focus:border-primary transition-all font-bold text-primary shadow-soft cursor-pointer"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Tous types</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        <div className="relative group/select">
          <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <select 
            className="w-full appearance-none bg-white border-2 border-border/50 pl-12 pr-12 py-4 rounded-2xl focus:outline-none focus:border-primary transition-all font-bold text-primary shadow-soft cursor-pointer"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="">Toute l'Afrique</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        <div className="flex items-center space-x-3 md:col-span-2">
          <input 
            type="number" 
            placeholder="Prix Min" 
            className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl focus:outline-none focus:border-primary font-bold text-primary shadow-soft"
            onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
            value={priceRange[0] || ''}
          />
          <input 
            type="number" 
            placeholder="Prix Max" 
            className="w-full bg-white border-2 border-border/50 px-6 py-4 rounded-2xl focus:outline-none focus:border-primary font-bold text-primary shadow-soft"
            onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
            value={priceRange[1] === 10000000 ? '' : priceRange[1]}
          />
        </div>
      </div>
    </div>
  )
}
