'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Leaf, TrendingUp, TreeDeciduous, 
  Zap, Recycle, Globe, BarChart3, 
  ArrowRight, ShieldCheck, Activity,
  Layers, Package, Droplets, Wind,
  ChevronRight, ArrowLeftRight, Loader2
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell,
  PieChart, Pie
} from 'recharts'
import Link from 'next/link'

const globalImpactData = [
  { name: 'Jan', co2: 120, waste: 45 },
  { name: 'Fév', co2: 240, waste: 80 },
  { name: 'Mar', co2: 380, waste: 120 },
  { name: 'Avr', co2: 520, waste: 190 },
  { name: 'Mai', co2: 780, waste: 240 },
  { name: 'Juin', co2: 1050, waste: 310 },
]

export default function ImpactTrackerPage() {
  const [activeMetric, setActiveMetric] = useState<'co2' | 'waste'>('co2')
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [topUsers, setTopUsers] = useState<any[]>([])
  
  const supabase = createClient()

  useEffect(() => {
    async function fetchImpact() {
      setLoading(true)
      
      // Global stats (user_id IS NULL)
      const { data: globalData } = await supabase
        .from('impact_stats')
        .select('*')
        .is('user_id', null)
        .single()
      
      if (globalData) setStats(globalData)

      // Top users (profiles joined with impact_stats)
      const { data: userData } = await supabase
        .from('impact_stats')
        .select(`
          total_tonnes_recycled,
          total_co2_avoided_kg,
          profiles:user_id (id, company_name, city, is_verified)
        `)
        .not('user_id', 'is', null)
        .order('total_tonnes_recycled', { ascending: false })
        .limit(4)
      
      if (userData) setTopUsers(userData as any)
      
      setLoading(false)
    }

    fetchImpact()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Calcul de l'impact...</p>
      </div>
    )
  }

  const impactMetrics = [
    { 
      label: 'CO₂ Évité Total', 
      value: stats ? `${(stats.total_co2_avoided_kg / 1000).toFixed(1)} t` : '1.2 t', 
      icon: Wind, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50' 
    },
    { 
      label: 'Déchets Valorisés', 
      value: stats ? `${stats.total_tonnes_recycled} t` : '0.8 t', 
      icon: Recycle, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50' 
    },
    { 
      label: 'Volume Économique', 
      value: stats ? `${(stats.total_economic_volume / 1000000).toFixed(1)} M` : '0.5 M', 
      icon: TrendingUp, 
      color: 'text-accent', 
      bg: 'bg-accent/10' 
    }
  ]

  return (
    <div className="container mx-auto px-6 space-y-24 py-12 pb-32">
      {/* Hero Section */}
      <section className="text-center space-y-12 relative overflow-hidden py-20">
        <div className="absolute inset-0 bg-primary/5 blur-[150px] -z-10 animate-pulse"></div>
        <div className="space-y-6 max-w-4xl mx-auto">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest border border-primary/20"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Données Certifiées NkapLoop</span>
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-black text-primary leading-none tracking-tighter uppercase">
            Notre <span className="text-accent italic">Impact</span> <br /> Environnemental
          </h1>
          <p className="text-xl md:text-2xl text-foreground/50 font-medium leading-relaxed max-w-3xl mx-auto">
            Chaque transaction sur NkapLoop est une victoire pour la planète. Voici le résultat concret de notre engagement collectif.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
          {impactMetrics.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-10 rounded-[3.5rem] border-2 border-border shadow-soft flex flex-col items-center space-y-6 hover:shadow-deep transition-all hover:border-primary/20"
            >
              <div className={`w-20 h-20 ${stat.bg} ${stat.color} rounded-3xl flex items-center justify-center shadow-inner`}>
                <stat.icon className="w-10 h-10" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-5xl font-black text-primary">{stat.value}</p>
                <p className="text-xs font-black uppercase tracking-widest text-foreground/40">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Analytics Dashboard */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Growth Chart */}
        <div className="lg:col-span-2 bg-white p-12 rounded-[4rem] border-2 border-border shadow-soft space-y-12">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Croissance de l'Impact</h3>
              <p className="text-lg text-foreground/40 font-bold">Évolution mensuelle des ressources préservées.</p>
            </div>
            <div className="flex bg-primary/5 p-2 rounded-2xl border border-primary/10">
              <button 
                onClick={() => setActiveMetric('co2')}
                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeMetric === 'co2' ? 'bg-white text-primary shadow-soft' : 'text-primary/40 hover:text-primary'}`}
              >
                CO₂ Évité
              </button>
              <button 
                onClick={() => setActiveMetric('waste')}
                className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeMetric === 'waste' ? 'bg-white text-primary shadow-soft' : 'text-primary/40 hover:text-primary'}`}
              >
                Déchets
              </button>
            </div>
          </div>

          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={globalImpactData}>
                <defs>
                  <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 14, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 14, fontWeight: 700, fill: '#94a3b8' }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '32px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.1)', padding: '24px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={activeMetric === 'co2' ? 'co2' : 'waste'} 
                  stroke="#d4af37" 
                  strokeWidth={6} 
                  fillOpacity={1} 
                  fill="url(#colorMetric)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stats & Tips */}
        <div className="space-y-12">
          <div className="bg-primary text-secondary p-12 rounded-[4rem] shadow-deep space-y-10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-125 transition-transform duration-1000">
              <Globe className="w-40 h-40 text-white" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter relative z-10">Objectif 2026</h3>
            <div className="space-y-12 relative z-10">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm font-black uppercase tracking-widest text-secondary/40">
                  <span>Progrès Annuel</span>
                  <span className="text-accent">32%</span>
                </div>
                <div className="h-6 w-full bg-white/5 rounded-full overflow-hidden border border-white/10 p-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '32%' }}
                    className="h-full bg-accent rounded-full shadow-[0_0_20px_rgba(212,175,55,0.5)]"
                  ></motion.div>
                </div>
              </div>
              <p className="text-xl font-medium text-secondary/60 leading-relaxed">
                Nous visons à détourner <span className="text-white font-black">5,000 tonnes</span> de déchets des décharges sauvages d'ici la fin de l'année.
              </p>
            </div>
          </div>

          <div className="bg-accent/10 p-12 rounded-[4rem] border-2 border-accent/20 space-y-8">
            <div className="w-16 h-16 bg-accent text-white rounded-3xl flex items-center justify-center shadow-soft">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Saviez-vous ?</h3>
            <p className="text-xl text-primary/60 font-medium leading-relaxed">
              Le recyclage d'une tonne d'aluminium permet d'économiser assez d'énergie pour alimenter une maison moyenne pendant <span className="text-primary font-black">10 ans</span>.
            </p>
            <Link href="/marketplace" className="inline-flex items-center space-x-2 text-primary font-black uppercase tracking-widest text-xs hover:text-accent transition-colors">
              <span>Commencer à valoriser</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* User Impact Showcase */}
      <section className="bg-secondary p-16 md:p-24 rounded-[5rem] space-y-20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(6,78,59,0.05),transparent)]"></div>
        
        <div className="flex flex-col md:row items-end justify-between gap-12 relative z-10">
          <div className="space-y-6 max-w-2xl text-center md:text-left">
            <h2 className="text-4xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-none">
              Les Champions de <br /> <span className="text-accent italic">La Loop</span>
            </h2>
            <p className="text-xl text-primary/60 font-medium leading-relaxed">
              Découvrez les entreprises et individus qui génèrent le plus d'impact sur la plateforme.
            </p>
          </div>
          <button className="bg-primary text-secondary px-12 py-6 rounded-3xl text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 whitespace-nowrap">
            Voir le classement complet
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
          {topUsers.length > 0 ? topUsers.map((item, i) => (
            <Link 
              key={i} 
              href={`/profile/${item.profiles?.id}`}
              className="bg-white p-10 rounded-[4rem] border-2 border-border shadow-soft hover:shadow-deep transition-all group hover:border-primary/10 block"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="w-16 h-16 bg-primary/5 text-primary rounded-[2rem] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  <BuildingIcon className="w-8 h-8" />
                </div>
                {item.profiles?.is_verified && (
                  <div className="text-[10px] font-black uppercase tracking-widest text-accent bg-accent/10 px-4 py-2 rounded-xl">
                    Vérifié
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <h4 className="text-2xl font-black text-primary leading-tight group-hover:text-accent transition-colors">
                  {item.profiles?.company_name || 'Utilisateur'}
                </h4>
                <div className="flex items-center space-x-3 text-sm font-bold text-foreground/40">
                  <MapPinIcon className="w-4 h-4" />
                  <span>{item.profiles?.city || 'Douala'}</span>
                </div>
                <div className="pt-6 border-t border-border flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-black text-primary">{item.total_tonnes_recycled}t</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Valorisé</p>
                  </div>
                  <ChevronRight className="w-6 h-6 text-primary/20 group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Link>
          )) : (
            <div className="col-span-full text-center py-20 bg-white/50 rounded-[4rem] border-2 border-dashed border-primary/10">
              <p className="text-xl font-bold text-primary opacity-40">En attente de nouveaux champions...</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-secondary p-20 rounded-[4.5rem] text-center space-y-12 shadow-deep relative overflow-hidden group">
        <div className="absolute inset-0 bg-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
        <div className="space-y-6 relative z-10">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none">
            Prêt à <span className="text-accent italic">Rejoindre</span> <br /> Le Mouvement ?
          </h2>
          <p className="text-xl text-secondary/60 font-medium max-w-2xl mx-auto">
            Chaque geste compte. Inscrivez votre entreprise et commencez à tracker votre impact dès aujourd'hui.
          </p>
        </div>
        <div className="flex flex-col md:row items-center justify-center gap-8 relative z-10">
          <Link href="/register" className="w-full md:w-auto bg-white text-primary px-16 py-8 rounded-[2.5rem] text-2xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95">
            Créer un compte Impact
          </Link>
          <Link href="/marketplace" className="w-full md:w-auto bg-transparent text-white border-2 border-white/20 px-16 py-8 rounded-[2.5rem] text-2xl font-black hover:bg-white/5 transition-all active:scale-95">
            Explorer la Loop
          </Link>
        </div>
      </section>
    </div>
  )
}

function BuildingIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M8 10h.01"/><path d="M16 10h.01"/><path d="M8 14h.01"/><path d="M16 14h.01"/></svg>
  )
}

function MapPinIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
  )
}
