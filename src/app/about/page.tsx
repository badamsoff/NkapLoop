'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Recycle, Target, ShieldCheck, Globe, Users, TrendingUp, ArrowRight, Zap, Leaf, Building2, BarChart3, Factory } from 'lucide-react'
import Link from 'next/link'

export default function AboutPage() {
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  const stats = [
    { label: 'Entreprises Actives', value: '250+' },
    { label: 'Villes Couvertes', value: '12' },
    { label: 'Tonnes Valorisées', value: '1,500' },
    { label: 'CO2 Évité (Tonnes)', value: '850' }
  ]

  const values = [
    { 
      title: 'Impact Radical', 
      icon: Zap, 
      text: 'Chaque kilo valorisé compte. Nous optimisons les flux pour maximiser la réduction de l\'empreinte carbone industrielle.',
      color: 'bg-accent'
    },
    { 
      title: 'Technologie Locale', 
      icon: Globe, 
      text: 'Une infrastructure digitale conçue pour les réalités logistiques et économiques du continent africain.',
      color: 'bg-primary'
    },
    { 
      title: 'Transparence B2B', 
      icon: ShieldCheck, 
      text: 'Audit des acteurs, traçabilité des matières et sécurisation des transactions pour une confiance totale.',
      color: 'bg-accent'
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section - Industrial Vibe */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 -skew-x-12 translate-x-1/4 -z-10" />
        <div className="container mx-auto px-6">
          <div className="max-w-5xl">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                <Recycle className="w-4 h-4 text-primary" />
                <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">L'avenir est circulaire</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-black text-primary leading-[0.85] tracking-tighter uppercase">
                Réinventer la <br />
                <span className="text-accent italic">Ressource</span> <br />
                Industrielle
              </h1>
              
              <p className="text-xl md:text-2xl text-foreground/60 font-medium leading-relaxed max-w-3xl">
                NkapLoop est la plateforme technologique pionnière en Afrique centrale dédiée à la valorisation des flux de matières secondaires.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="container mx-auto px-6 py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="space-y-2 border-l-2 border-primary/10 pl-8"
            >
              <p className="text-4xl md:text-6xl font-black text-primary tracking-tighter">{stat.value}</p>
              <p className="text-xs font-black uppercase tracking-widest text-foreground/40">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mission Section */}
      <section className="container mx-auto px-6 py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="space-y-12">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-6xl font-black text-primary tracking-tighter uppercase leading-tight">
                Notre Vision : <br /> Un Continent sans <br /> <span className="text-accent">Déchets Perdus</span>
              </h2>
              <div className="w-24 h-2 bg-accent" />
              <div className="space-y-6 text-lg text-foreground/60 font-medium leading-relaxed">
                <p>
                  En Afrique, d'immenses volumes de matières recyclables finissent dans la nature, alors que les industries locales importent des matières premières vierges à prix d'or.
                </p>
                <p className="text-foreground/80">
                  NkapLoop résout cette aberration économique. Nous connectons numériquement les gisements de déchets industriels aux unités de transformation, créant une boucle de valeur locale et durable.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { icon: Factory, title: 'Optimisation Industrielle', desc: 'Réduisez vos coûts d\'approvisionnement.' },
                { icon: BarChart3, title: 'Impact Mesurable', desc: 'Reporting ESG automatisé pour vos activités.' }
              ].map((item, i) => (
                <div key={i} className="bg-primary/5 p-8 rounded-[2.5rem] border border-primary/10 space-y-4">
                  <item.icon className="w-10 h-10 text-accent" />
                  <h4 className="text-xl font-black text-primary uppercase">{item.title}</h4>
                  <p className="text-sm font-bold text-primary/40 uppercase tracking-widest leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-accent/20 blur-2xl -z-10 rounded-[5rem]" />
            <div className="overflow-hidden rounded-[4rem] border-8 border-white shadow-deep">
              <img 
                src="https://images.unsplash.com/photo-1530124560677-bdaeaef2f9cd?auto=format&fit=crop&q=80&w=1200" 
                className="w-full h-[600px] object-cover hover:scale-105 transition-transform duration-1000"
                alt="Industrial Recycling"
              />
            </div>
            {/* Overlay card */}
            <div className="absolute -bottom-10 -right-10 bg-primary text-white p-10 rounded-[3rem] shadow-deep space-y-2 hidden md:block max-w-xs">
              <p className="text-4xl font-black text-accent tracking-tighter">CIRCULARITÉ</p>
              <p className="text-sm font-medium opacity-70 leading-relaxed">
                "Nous ne gérons pas des déchets, nous gérons l'avenir industriel de l'Afrique."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values - Dark Section */}
      <section className="bg-primary py-32 text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="grid grid-cols-6 h-full gap-px bg-white/10">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-full border-r border-white/10" />)}
          </div>
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center space-y-8 max-w-3xl mx-auto mb-24">
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter leading-none">L'ADN NkapLoop</h2>
            <p className="text-lg text-secondary/60 font-medium">Nos piliers pour une révolution circulaire pérenne.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {values.map((v, i) => (
              <motion.div 
                key={i} 
                whileHover={{ y: -10 }}
                className="bg-white/5 border border-white/10 p-12 rounded-[4rem] space-y-8 group transition-all"
              >
                <div className={`w-20 h-20 ${v.color} rounded-3xl flex items-center justify-center shadow-deep group-hover:scale-110 transition-transform`}>
                  <v.icon className="w-10 h-10 text-white" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black uppercase tracking-tighter">{v.title}</h3>
                  <p className="text-lg text-secondary/60 font-medium leading-relaxed">{v.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners/Network */}
      <section className="container mx-auto px-6 py-32 space-y-20">
        <div className="flex flex-col md:flex-row items-end justify-between gap-12 border-b border-border/50 pb-12">
          <div className="space-y-4 max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-none">
              Rejoignez le <br /> <span className="text-accent italic">Mouvement</span>
            </h2>
            <p className="text-xl text-foreground/40 font-medium">
              Plus de 250 acteurs industriels optimisent déjà leurs flux on NkapLoop.
            </p>
          </div>
          <Link href={user ? "/dashboard" : "/register"} className="bg-primary text-secondary px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-deep hover:bg-accent hover:text-white transition-all">
            {user ? "Accéder à mon espace" : "Devenir Partenaire"}
          </Link>
        </div>

        {/* Logo Grid placeholder style */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
           {Array.from({ length: 5 }).map((_, i) => (
             <div key={i} className="h-20 bg-primary/10 rounded-2xl border border-primary/20 flex items-center justify-center p-6">
                <Building2 className="w-8 h-8 text-primary" />
             </div>
           ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="container mx-auto px-6 pb-32">
        <div className="bg-accent rounded-[5rem] p-16 md:p-32 text-center space-y-12 relative overflow-hidden group shadow-deep">
          <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none" />
          <div className="space-y-8 relative z-10">
            <h2 className="text-4xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
              Bouclons la boucle <br /> <span className="text-primary italic">Ensemble</span>
            </h2>
            <p className="text-xl md:text-2xl text-white/80 font-medium max-w-3xl mx-auto leading-relaxed">
              Prêt à transformer vos déchets en opportunités stratégiques ? Nos experts en économie circulaire vous accompagnent.
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 relative z-10 pt-8">
            <button className="bg-white text-primary px-16 py-8 rounded-[2.5rem] text-xl font-black shadow-deep hover:bg-primary hover:text-white transition-all active:scale-95 min-w-[300px]">
              Contacter un Expert
            </button>
            <Link href="/marketplace" className="text-white font-black uppercase tracking-[0.2em] text-xs flex items-center space-x-4 hover:opacity-70 transition-opacity">
              <span>Explorer la Marketplace</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
