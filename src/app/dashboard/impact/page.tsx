'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Leaf, TrendingUp, Award, Zap, 
  Target, BarChart3, Globe, Recycle,
  ShieldCheck, ArrowUpRight, Loader2, Sparkles,
  ChevronRight
} from 'lucide-react'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface ImpactStats {
  user_id: string
  total_tonnes_recycled: number
  total_co2_avoided_kg: number
  total_economic_volume: number
  total_ads_published: number
  impact_score: number
}

export default function ImpactPage() {
  const [stats, setStats] = useState<ImpactStats | null>(null)
  const [globalStats, setGlobalStats] = useState<any>(null)
  const [leaderboard, setLeaderboard] = useState<ImpactStats[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchImpact() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Fetch user specific impact from our new view
      const { data: userStats } = await supabase
        .from('user_impact_scores')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (userStats) setStats(userStats)

      // Fetch leaderboard
      const { data: topUsers } = await supabase
        .from('user_impact_scores')
        .select('*')
        .order('impact_score', { ascending: false })
        .limit(10)

      if (topUsers) {
        setLeaderboard(topUsers)
        
        // Fetch global impact (sum of all users)
        const global = topUsers.reduce((acc, curr) => ({
          tonnes: acc.tonnes + Number(curr.total_tonnes_recycled),
          co2: acc.co2 + Number(curr.total_co2_avoided_kg),
          volume: acc.volume + Number(curr.total_economic_volume)
        }), { tonnes: 0, co2: 0, volume: 0 })
        setGlobalStats(global)
      }

      setLoading(false)
    }

    fetchImpact()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Calcul de votre impact...</p>
      </div>
    )
  }

  const score = stats?.impact_score || 0
  const rank = score > 1000 ? 'Légende Circulaire' : score > 500 ? 'Expert Éco' : score > 100 ? 'Acteur Engagé' : 'Débutant Vert'

  return (
    <div className="space-y-12 pb-32">
      {/* Header Impact */}
      <div className="relative overflow-hidden bg-primary text-secondary p-12 lg:p-16 rounded-[4.5rem] shadow-deep">
        <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
          <Globe className="w-80 h-80 text-secondary animate-pulse" />
        </div>
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center space-x-3 bg-secondary/10 px-6 py-2.5 rounded-full border border-secondary/20">
              <Sparkles className="w-5 h-5 text-accent" />
              <span className="text-sm font-black uppercase tracking-widest">{rank}</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-black tracking-tighter uppercase leading-none">
              Mon <span className="text-accent italic">Impact</span> <br />Réel
            </h1>
            
            <p className="text-xl text-secondary/60 font-medium max-w-md">
              Chaque action compte. Votre score d'impact reflète votre contribution directe à l'économie circulaire au Cameroun.
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 rounded-[3.5rem] space-y-8 text-center lg:text-left">
             <div className="space-y-2">
               <p className="text-sm font-black uppercase tracking-widest text-secondary/40">Score d'impact total</p>
               <div className="text-8xl font-black tracking-tighter text-accent flex items-center justify-center lg:justify-start">
                 {score.toLocaleString()}
                 <Award className="w-12 h-12 ml-4 text-secondary/20" />
               </div>
             </div>
             
             <div className="grid grid-cols-2 gap-8 border-t border-white/10 pt-8">
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-secondary/40">Niveau actuel</p>
                 <p className="text-lg font-black">{rank}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-secondary/40">Prochain badge</p>
                 <p className="text-lg font-black text-accent">{score > 1000 ? 'MAX' : 'Prochainement'}</p>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { 
            label: 'Tonnes Recyclées', 
            value: stats?.total_tonnes_recycled || 0, 
            unit: 'Tonnes', 
            icon: Recycle, 
            color: 'text-emerald-500', 
            bg: 'bg-emerald-50',
            desc: 'Déchets détournés des décharges'
          },
          { 
            label: 'CO₂ Économisé', 
            value: stats?.total_co2_avoided_kg || 0, 
            unit: 'Kg CO₂', 
            icon: Leaf, 
            color: 'text-accent', 
            bg: 'bg-accent/5',
            desc: 'Empreinte carbone réduite'
          },
          { 
            label: 'Volume Économique', 
            value: (stats?.total_economic_volume || 0).toLocaleString(), 
            unit: 'FCFA', 
            icon: TrendingUp, 
            color: 'text-primary', 
            bg: 'bg-primary/5',
            desc: 'Valeur générée par vos échanges'
          },
        ].map((item, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={item.label} 
            className="bg-white p-10 rounded-[3rem] border border-border shadow-soft hover:shadow-deep transition-all group"
          >
            <div className={`w-16 h-16 ${item.bg} rounded-2xl flex items-center justify-center mb-8 group-hover:rotate-12 transition-transform`}>
              <item.icon className={`w-8 h-8 ${item.color}`} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black uppercase tracking-widest text-primary/40">{item.label}</p>
              <div className="flex items-baseline space-x-2">
                <span className="text-4xl font-black text-primary tracking-tighter">{item.value}</span>
                <span className="text-sm font-bold text-primary/40 uppercase">{item.unit}</span>
              </div>
              <p className="text-xs font-medium text-foreground/40 mt-4">{item.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Actions History (Simplified for Impact) */}
        <section className="bg-white p-12 rounded-[4rem] border border-border space-y-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-2xl font-black text-primary uppercase tracking-tighter">Mes Actions Impact</h2>
            </div>
            <Link href="/dashboard/ads" className="text-sm font-black text-accent hover:underline uppercase tracking-widest">Voir tout</Link>
          </div>

          <div className="space-y-6">
            <div className="flex items-center space-x-6 p-6 bg-[#f8f9fa] rounded-3xl border border-border/50">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-soft">
                <Zap className="w-6 h-6 text-yellow-500" />
              </div>
              <div className="flex-grow">
                <p className="font-black text-primary uppercase tracking-tighter">Annonces Publiées</p>
                <p className="text-sm text-foreground/40 font-medium">{stats?.total_ads_published || 0} opportunités créées</p>
              </div>
              <div className="text-right">
                <p className="font-black text-primary">+{(stats?.total_ads_published || 0) * 50}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/30">Points</p>
              </div>
            </div>

            <div className="flex items-center space-x-6 p-6 bg-[#f8f9fa] rounded-3xl border border-border/50">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-soft">
                <ShieldCheck className="w-6 h-6 text-accent" />
              </div>
              <div className="flex-grow">
                <p className="font-black text-primary uppercase tracking-tighter">Statut Vérification</p>
                <p className="text-sm text-foreground/40 font-medium">Confiance et Sécurité</p>
              </div>
              <div className="text-right">
                <p className="font-black text-primary">+{stats?.impact_score && stats.impact_score > 200 ? 200 : 0}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-primary/30">Points</p>
              </div>
            </div>
          </div>
        </section>

        {/* Community Impact */}
        <section className="bg-accent text-white p-12 rounded-[4rem] relative overflow-hidden flex flex-col justify-between group shadow-deep">
          <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none group-hover:scale-110 transition-transform">
            <Globe className="w-64 h-64" />
          </div>
          
          <div className="space-y-8 relative z-10">
            <h2 className="text-3xl font-black uppercase tracking-tighter leading-none">Impact <br />Communautaire</h2>
            <p className="text-white/70 font-medium leading-relaxed">
              Ensemble, nous construisons une boucle infinie de ressources au Cameroun. Voici l'impact total de tous nos utilisateurs.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 pt-12 relative z-10">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Total Tonnes</p>
              <p className="text-4xl font-black">{(globalStats?.tonnes || 0).toLocaleString()}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/50">CO₂ Économisé</p>
              <p className="text-4xl font-black">{(globalStats?.co2 || 0).toLocaleString()} kg</p>
            </div>
            <div className="col-span-2 pt-4 border-t border-white/10">
               <div className="flex items-center justify-between">
                 <p className="text-sm font-black uppercase tracking-widest text-white/50">Économie générée</p>
                 <p className="text-2xl font-black">{(globalStats?.volume || 0).toLocaleString()} <span className="text-xs opacity-50">FCFA</span></p>
               </div>
            </div>
          </div>
        </section>
      </div>

      {/* Leaderboard */}
      <section className="bg-white p-12 rounded-[4rem] border border-border space-y-12">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center">
            <Award className="w-6 h-6 text-accent" />
          </div>
          <div className="space-y-1">
            <h2 className="text-3xl font-black text-primary uppercase tracking-tighter">Leaderboard d'Impact</h2>
            <p className="text-sm text-foreground/40 font-medium tracking-wide uppercase font-black">Les 10 meilleurs acteurs de l'économie circulaire</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-4">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-widest text-primary/30">
                <th className="px-8 pb-4">Rang</th>
                <th className="px-8 pb-4">Acteur</th>
                <th className="px-8 pb-4">Annonces</th>
                <th className="px-8 pb-4">Impact CO₂</th>
                <th className="px-8 pb-4 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="space-y-4">
              {leaderboard.map((user, index) => (
                <tr 
                  key={user.user_id} 
                  className={`group transition-all ${user.user_id === stats?.user_id ? 'bg-primary text-secondary' : 'bg-[#f8f9fa] hover:bg-white hover:shadow-soft'}`}
                >
                  <td className="px-8 py-6 rounded-l-[2rem] first:font-black">
                    <div className="flex items-center space-x-3">
                      <span className="text-xl font-black">#{index + 1}</span>
                      {index < 3 && <Sparkles className={`w-4 h-4 ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-slate-400' : 'text-amber-600'}`} />}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${user.user_id === stats?.user_id ? 'bg-secondary text-primary' : 'bg-primary text-secondary shadow-soft'}`}>
                        {(user.company_name || user.full_name || '?')[0]}
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-black uppercase tracking-tighter truncate max-w-[200px]">{user.company_name || user.full_name || 'Utilisateur anonyme'}</p>
                        <p className={`text-[10px] font-black uppercase tracking-widest ${user.user_id === stats?.user_id ? 'text-secondary/40' : 'text-primary/30'}`}>Cameroun</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black">{user.total_ads_published}</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-2">
                      <Leaf className={`w-4 h-4 ${user.user_id === stats?.user_id ? 'text-secondary' : 'text-accent'}`} />
                      <span className="font-black">{user.total_co2_avoided_kg} kg</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 rounded-r-[2rem] text-right">
                    <div className="flex items-center justify-end space-x-3">
                      <span className={`text-2xl font-black ${user.user_id === stats?.user_id ? 'text-accent' : 'text-primary'}`}>{Number(user.impact_score).toLocaleString()}</span>
                      <ChevronRight className={`w-5 h-5 ${user.user_id === stats?.user_id ? 'text-secondary/20' : 'text-primary/10'}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
