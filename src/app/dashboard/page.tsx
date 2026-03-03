'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile, Listing, Transaction, ImpactStats, Wallet } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  TrendingUp, TrendingDown, Package, ArrowLeftRight, 
  BarChart3, Recycle, Leaf, RefreshCcw, Landmark,
  Wallet as WalletIcon, PieChart, Activity, CheckCircle2, AlertCircle,
  Clock, ArrowRight, ChevronRight, Loader2, Plus, ShieldCheck
} from 'lucide-react'
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell 
} from 'recharts'
import Link from 'next/link'

const data = [
  { name: 'Jan', value: 400, impact: 240 },
  { name: 'Fév', value: 300, impact: 139 },
  { name: 'Mar', value: 200, impact: 980 },
  { name: 'Avr', value: 278, impact: 390 },
  { name: 'Mai', value: 189, impact: 480 },
  { name: 'Juin', value: 239, impact: 380 },
]

export default function DashboardOverview() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [stats, setStats] = useState({
    activeAds: 0,
    pendingRequests: 0,
    totalSales: 0,
    impactScore: 0
  })
    const [recentTx, setRecentTx] = useState<Transaction[]>([])
    const [wallet, setWallet] = useState<Wallet | null>(null)
    const [loading, setLoading] = useState(true)


  const supabase = createClient()

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      
        if (user) {
          const { data: profData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
          if (profData) setProfile(profData as any)

          const isBuyer = (profData as any)?.role === 'buyer';

            const [
              { data: adsData },
              { data: reqData },
              { data: txsData },
              { data: impactData },
              { data: walletData }
            ] = await Promise.all([
              isBuyer 
                ? supabase.from('favorites').select('id').eq('user_id', user.id)
                : supabase.from('listings').select('id').eq('seller_id', user.id).eq('status', 'available'),
              isBuyer
                ? supabase.from('transactions').select('id').eq('buyer_id', user.id).eq('status', 'pending')
                : supabase.from('transactions').select('id').eq('seller_id', user.id).eq('status', 'pending'),
              supabase.from('transactions').select('*, listings(*), profiles:buyer_id(*)').or(`seller_id.eq.${user.id},buyer_id.eq.${user.id}`).order('created_at', { ascending: false }).limit(5),
              supabase.from('impact_stats').select('*').eq('user_id', user.id).single(),
              supabase.from('wallets').select('*').eq('user_id', user.id).single()
            ])

            if (txsData) setRecentTx(txsData as any)
            if (walletData) setWallet(walletData as any)

          
          setStats({
            activeAds: adsData?.length || 0,
            pendingRequests: reqData?.length || 0,
            totalSales: impactData?.total_economic_volume || 0,
            impactScore: impactData?.total_co2_avoided_kg || 0
          })
        }
      setLoading(false)
    }
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Génération de votre espace...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-20">
            {/* Verification Alert for Unverified Users */}
            {profile?.role !== 'buyer' && !profile?.is_verified && profile?.role !== 'admin' && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-amber-50 border-2 border-dashed border-amber-200 p-8 rounded-[3.5rem] flex flex-col md:flex-row items-center justify-between gap-6"
              >
                <div className="flex items-center space-x-6 text-center md:text-left">
                  <div className="w-16 h-16 bg-amber-100 rounded-[2rem] flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-amber-900 uppercase tracking-tighter">Votre profil n'est pas encore vérifié</h3>
                    <p className="text-sm font-medium text-amber-700/70 leading-relaxed">
                      {profile?.verification_status === 'pending' 
                        ? "Votre demande est en cours d'examen. Nous vous notifierons dès qu'elle sera traitée."
                        : "Pour publier des annonces et accéder à toutes les fonctionnalités de vente, vous devez demander la vérification de votre compte."
                      }
                    </p>
                  </div>
                </div>
                {profile?.verification_status !== 'pending' && (
                  <Link 
                    href="/dashboard/verification" 
                    className="bg-amber-600 text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-soft hover:bg-amber-700 transition-all whitespace-nowrap"
                  >
                    Demander la vérification
                  </Link>
                )}
              </motion.div>
            )}

              {/* Seller Promotion Card */}
            {profile?.role !== 'buyer' && profile?.role === 'seller' && stats.activeAds === 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-accent text-white p-12 rounded-[4rem] shadow-deep flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-12 opacity-10 -z-0">
                <Package className="w-48 h-48" />
              </div>
              <div className="space-y-4 relative z-10 text-center md:text-left">
                <h2 className="text-4xl font-black uppercase tracking-tighter">Lancez Votre Activité</h2>
                <p className="text-xl text-white/70 font-medium max-w-xl">Vous n'avez pas encore d'annonces actives. Publiez votre première offre pour commencer à générer de l'impact et des revenus.</p>
              </div>
              <Link href="/dashboard/ads/new" className="bg-white text-primary px-12 py-6 rounded-[2rem] text-xl font-black shadow-soft hover:bg-primary hover:text-white transition-all active:scale-95 relative z-10 whitespace-nowrap">
                Poster ma première offre
              </Link>
            </motion.div>
          )}

          {/* Header */}
          <section className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
                Bonjour, <span className="text-accent italic">{profile?.company_name || profile?.full_name || 'Utilisateur'}</span>
              </h1>
              <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Aperçu Stratégique de votre Activité</p>
            </div>
                <div className="flex items-center space-x-4">
                  {(profile?.role !== 'buyer') && (profile?.is_verified || profile?.role === 'admin') && (
                    <Link href="/dashboard/ads/new" className="bg-primary text-secondary px-8 py-4 rounded-2xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center space-x-3 group uppercase tracking-widest text-xs">
                      <Plus className="w-5 h-5" />
                      <span>Nouvelle Annonce</span>
                    </Link>
                  )}
                </div>

          </section>

            {/* Stats Grid */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { 
                  label: profile?.role === 'buyer' ? 'Mes Favoris' : (profile?.role === 'service_provider' ? 'Services Actifs' : 'Annonces Actives'), 
                  value: stats.activeAds, 
                  icon: Package, 
                  color: 'text-primary', 
                  bg: 'bg-primary/5', 
                  growth: '+0' 
                },
                { 
                  label: profile?.role === 'buyer' ? 'Demandes Envoyées' : 'Demandes Reçues', 
                  value: stats.pendingRequests, 
                  icon: ArrowLeftRight, 
                  color: 'text-accent', 
                  bg: 'bg-accent/5', 
                  growth: '+0' 
                },
                { 
                  label: 'Portefeuille (FCFA)', 
                  value: wallet?.balance?.toLocaleString() || '0', 
                  icon: WalletIcon, 
                  color: 'text-emerald-600', 
                  bg: 'bg-emerald-50', 
                  growth: 'Actif' 
                },
                { label: 'Impact CO₂ (kg)', value: stats.impactScore, icon: Leaf, color: 'text-accent', bg: 'bg-accent/5', growth: '+0kg' }
              ].map((stat, i) => (

              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-[3rem] border border-border shadow-soft space-y-6 group hover:shadow-deep transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] -z-0">
                  <stat.icon className="w-16 h-16" />
                </div>
                <div className="flex items-center justify-between relative z-10">
                  <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                    <stat.icon className="w-7 h-7" />
                  </div>
                  <div className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${stat.growth.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                    {stat.growth}
                  </div>
                </div>
                <div className="space-y-1 relative z-10">
                  <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{stat.label}</p>
                  <p className="text-3xl font-black text-primary">{stat.value}</p>
                </div>
              </motion.div>
            ))}
          </section>

          {/* Charts & Activity */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Chart */}
            <div className="lg:col-span-2 bg-white p-12 rounded-[4rem] border border-border shadow-soft space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Analyse de Performance</h3>
                <div className="flex items-center space-x-2 bg-primary/5 p-1 rounded-2xl border border-primary/10">
                  <button className="px-6 py-2 bg-white rounded-xl shadow-soft text-[10px] font-black text-primary uppercase tracking-widest">Volume</button>
                  <button className="px-6 py-2 text-[10px] font-black text-primary/40 uppercase tracking-widest">Impact</button>
                </div>
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#064e3b" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#064e3b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} dx={-10} />
                    <Tooltip contentStyle={{ borderRadius: '32px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.1)', padding: '24px' }} />
                    <Area type="monotone" dataKey="value" stroke="#064e3b" strokeWidth={5} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Transactions List */}
            <div className="bg-white p-10 rounded-[4rem] border border-border shadow-soft space-y-10 flex flex-col">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Derniers Flux</h3>
                <Link href="/dashboard/transactions" className="text-[10px] font-black text-accent hover:text-primary transition-all flex items-center space-x-2 uppercase tracking-widest">
                  <span>Tout voir</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-4 flex-grow overflow-y-auto no-scrollbar">
                {recentTx.length > 0 ? recentTx.map((tx) => (
                  <div key={tx.id} className="group p-6 rounded-[2rem] border-2 border-transparent hover:border-primary/10 hover:bg-primary/5 transition-all flex items-center justify-between">
                    <div className="flex items-center space-x-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-border shadow-soft group-hover:bg-white transition-all ${
                        tx.status === 'pending' ? 'bg-amber-50 text-amber-600' : 
                        tx.status === 'accepted' ? 'bg-emerald-50 text-emerald-600' : 
                        'bg-primary/5 text-primary'
                      }`}>
                        <ArrowLeftRight className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-lg font-black text-primary line-clamp-1">{tx.listings?.title}</h5>
                        <p className="text-xs font-bold text-foreground/40 uppercase tracking-widest">{tx.status === 'pending' ? 'Demande reçue' : 'Transaction'}</p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-lg font-black text-primary">{tx.price?.toLocaleString()} <span className="text-[10px] opacity-40">FCFA</span></p>
                      <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg inline-block ${
                        tx.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                        tx.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' : 
                        'bg-primary/10 text-primary'
                      }`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <AlertCircle className="w-12 h-12 text-primary/10" />
                    <p className="text-sm font-bold text-primary/40 uppercase tracking-widest">Aucune activité récente</p>
                  </div>
                )}
              </div>
              
              <div className="pt-8 border-t border-border mt-auto">
                <Link href="/marketplace" className="w-full btn-secondary py-5 flex items-center justify-center space-x-3 rounded-[1.5rem] group">
                  <span>Explorer la Marketplace</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </section>

            {/* Profile & Badge Section */}
            {profile?.role !== 'buyer' && (
              <section className="bg-primary text-white p-16 rounded-[4.5rem] relative overflow-hidden group shadow-deep">
                <div className="absolute top-0 right-0 p-16 opacity-5 -z-0 group-hover:scale-110 transition-transform duration-1000">
                  <ShieldCheck className="w-64 h-64 text-accent" />
                </div>
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                  <div className="space-y-8">
                    <div className="inline-flex items-center space-x-3 bg-white/10 px-6 py-2 rounded-full border border-white/10">
                      <Activity className="w-5 h-5 text-accent" />
                      <span className="text-xs font-black uppercase tracking-widest">Score de Confiance : {profile?.rating}</span>
                    </div>
                    <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter leading-none">
                      Élevez Votre <span className="text-accent italic">Impact</span>
                    </h2>
                      <p className="text-xl text-white/60 font-medium leading-relaxed max-w-xl">
                        Complétez les vérifications de votre entreprise pour débloquer le badge <span className="text-white font-black">Vérifié</span> et augmenter vos chances de vente de 40%.
                      </p>
                      <Link href="/dashboard/verification" className="bg-white text-primary px-12 py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 inline-block text-center">
                        Vérifier mon entreprise
                      </Link>

                  </div>
                  
                  <div className="grid grid-cols-2 gap-8">
                    {[
                      { label: 'Tonnes Recyclées', value: '12.4', icon: Recycle, color: 'text-emerald-400' },
                      { label: 'Volume d\'Affaires', value: '1.2M', icon: Landmark, color: 'text-blue-400' },
                      { label: 'CO₂ Évité (Kg)', value: '850', icon: Leaf, color: 'text-accent' },
                      { label: 'Réussite Transaction', value: '98%', icon: CheckCircle2, color: 'text-white' }
                    ].map((card, i) => (
                      <div key={i} className="bg-white/5 border border-white/10 p-8 rounded-[2.5rem] space-y-4 hover:bg-white/10 transition-all">
                        <card.icon className={`w-8 h-8 ${card.color}`} />
                        <div className="space-y-1">
                          <p className="text-3xl font-black">{card.value}</p>
                          <p className="text-[10px] font-black uppercase tracking-widest text-white/40">{card.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
        </div>
  )
}
