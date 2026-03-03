'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { getSiteContent } from '@/lib/cms'
import { ArrowRight, Recycle, Leaf, RefreshCcw, ShieldCheck, TrendingUp, Globe, Truck, Building2, UserCircle2, Loader2 } from 'lucide-react'

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [content, setContent] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      const [{ data: { user: authUser } }, siteContent] = await Promise.all([
        supabase.auth.getUser(),
        getSiteContent()
      ])
      setUser(authUser)
      setContent(siteContent)
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Initialisation NkapLoop...</p>
      </div>
    )
  }

    // Fallback content if database is empty
    const c = {
      home_hero_badge: content?.home_hero_badge || "L'Économie Circulaire au Service de l'Afrique",
      home_hero_title: content?.home_hero_title || 'Transformez vos <span class="text-accent">Déchets</span> en Ressources Stratégiques.',
      home_hero_description: content?.home_hero_description || 'NkapLoop est la marketplace B2B de référence pour valoriser vos matières recyclables. Connectez-vous aux acteurs locaux et optimisez votre empreinte écologique.',
      home_stats_recycleurs: content?.home_stats_recycleurs || '350+',
      home_stats_tonnes: content?.home_stats_tonnes || '15k',
      home_stats_impact: content?.home_stats_impact || '2.5M',
      home_infrastructure_title: content?.home_infrastructure_title || 'Une Infrastructure Digitale <span class="text-accent">Durable.</span>',
      home_infrastructure_description: content?.home_infrastructure_description || 'Nous structurons les filières de recyclage en facilitant les échanges entre producteurs de déchets et industriels.',
      home_cta_title: content?.home_cta_title || 'Rejoignez la <span class="text-accent">Révolution</span> Circulaire.',
      home_cta_description: content?.home_cta_description || 'Plus de 500 entreprises transforment déjà leurs flux de déchets en revenus sur NkapLoop.',
      home_hero_image_url: content?.home_hero_image_url || "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=1200",
      home_featured_listing_badge: content?.home_featured_listing_badge || "Opportunité Premium",
      home_featured_listing_price: content?.home_featured_listing_price || "Prix sur Demande",
      home_featured_listing_title: content?.home_featured_listing_title || "Lot de 10T de Aluminium 6063",
      home_featured_listing_location: content?.home_featured_listing_location || "Zone Industrielle, Douala • Certifié",
      home_category_1_title: content?.home_category_1_title || "Matières Recyclables",
      home_category_1_desc: content?.home_category_1_desc || "Plastiques (PET, PEHD), métaux ferreux, papier et carton. Gisement sourcé et vérifié.",
      home_category_2_title: content?.home_category_2_title || "Biens Reconditionnés",
      home_category_2_desc: content?.home_category_2_desc || "Équipements industriels et bureautiques remis à neuf. Prolongation du cycle de vie garantie.",
      home_category_3_title: content?.home_category_3_title || "Services Écologiques",
      home_category_3_desc: content?.home_category_3_desc || "Collecte spécialisée, audit de gestion des déchets et solutions logistiques durables.",
      home_trust_title: content?.home_trust_title || 'Un Écosystème de <span class="text-accent">Confiance.</span>',
      home_trust_feat_1_title: content?.home_trust_feat_1_title || 'Acteurs Audités',
      home_trust_feat_1_desc: content?.home_trust_feat_1_desc || 'Chaque entreprise sur la plateforme passe par un processus de vérification rigoureux.',
      home_trust_feat_2_title: content?.home_trust_feat_2_title || 'Reporting Impact',
      home_trust_feat_2_desc: content?.home_trust_feat_2_desc || 'Générez automatiquement vos rapports d\'impact environnemental pour chaque transaction.',
      home_trust_feat_3_title: content?.home_trust_feat_3_title || 'Paiements Sécurisés',
      home_trust_feat_3_desc: content?.home_trust_feat_3_desc || 'Transactions facilitées et sécurisées pour garantir le bon dénouement de vos échanges.'
    }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <div className="space-y-32">
      {/* Hero Section */}
      <section className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-12"
        >
            <div className="inline-flex items-center space-x-3 bg-primary/5 px-4 py-2 rounded-full border border-primary/10">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
              <span className="text-primary font-bold text-sm uppercase tracking-wider">{c.home_hero_badge}</span>
            </div>
            
            <h1 
              className="text-4xl md:text-6xl font-black text-primary leading-none tracking-tighter"
              dangerouslySetInnerHTML={{ __html: c.home_hero_title }}
            />
            
            <p className="text-lg md:text-xl text-foreground/60 leading-relaxed max-w-xl">
              {c.home_hero_description}
            </p>
            
            <div className="flex flex-col sm:row items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link href="/marketplace" className="w-full sm:w-auto btn-primary flex items-center justify-center space-x-3">
                <span>Explorer la marketplace</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href={user ? "/dashboard" : "/register"} className="w-full sm:w-auto btn-secondary flex items-center justify-center space-x-3 group">
                <span>{user ? "Mon Tableau de Bord" : "Devenir Vendeur"}</span>
                <Building2 className="w-5 h-5 group-hover:text-primary transition-colors" />
              </Link>
            </div>
            
            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border">
              <div>
                <p className="text-4xl font-black text-primary">{c.home_stats_recycleurs}</p>
                <p className="text-sm text-foreground/50 uppercase font-bold tracking-widest mt-1">Recycleurs</p>
              </div>
              <div>
                <p className="text-4xl font-black text-primary">{c.home_stats_tonnes}</p>
                <p className="text-sm text-foreground/50 uppercase font-bold tracking-widest mt-1">Tonnes Valorisées</p>
              </div>
              <div>
                <p className="text-4xl font-black text-primary">{c.home_stats_impact}</p>
                <p className="text-sm text-foreground/50 uppercase font-bold tracking-widest mt-1">Impact Éco (FCFA)</p>
              </div>
            </div>

        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-primary/5 rounded-[3rem] blur-2xl rotate-3"></div>
            <div className="relative bg-white rounded-[2.5rem] shadow-deep overflow-hidden border border-border group">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <img 
                src={c.home_hero_image_url} 
                alt="Recycling Facility" 
                className="w-full aspect-[4/5] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-8 left-8 right-8 p-8 bg-white/90 backdrop-blur-md rounded-2xl shadow-soft border border-border">
                <div className="flex items-center justify-between mb-4">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">{c.home_featured_listing_badge}</span>
                  <span className="text-primary font-black">{c.home_featured_listing_price}</span>
                </div>
                <h3 className="text-2xl font-bold text-primary mb-2">{c.home_featured_listing_title}</h3>
                <p className="text-sm text-foreground/60 mb-6 flex items-center space-x-2">
                  <Globe className="w-4 h-4" />
                  <span>{c.home_featured_listing_location}</span>
                </p>
                <button className="w-full btn-primary !py-3 !text-sm">Demander une offre</button>
              </div>
            </div>

          
          {/* Floating Impact Card */}
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-8 top-12 bg-accent text-white p-6 rounded-2xl shadow-deep max-w-[200px]"
          >
            <Leaf className="w-8 h-8 mb-4" />
            <p className="text-sm font-bold opacity-80 uppercase tracking-widest mb-1">Impact CO₂</p>
            <p className="text-2xl font-black">-12.4 Tonnes</p>
          </motion.div>
        </motion.div>
      </section>

        {/* Categories Grid */}
        <section className="bg-primary py-32">
          <div className="container mx-auto px-6">
          <div className="max-w-3xl mb-24">
            <h2 
              className="text-3xl md:text-5xl font-black text-secondary mb-8 leading-tight"
              dangerouslySetInnerHTML={{ __html: c.home_infrastructure_title }}
            />
            <p className="text-lg text-secondary/70">
              {c.home_infrastructure_description}
            </p>
          </div>


          
            <motion.div 
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
                {[
                  { 
                    title: c.home_category_1_title, 
                    desc: c.home_category_1_desc, 
                    icon: Recycle,
                    color: "bg-primary",
                    href: "/marketplace?cat=matieres-recyclables"
                  },
                  { 
                    title: c.home_category_2_title, 
                    desc: c.home_category_2_desc, 
                    icon: RefreshCcw,
                    color: "bg-accent",
                    href: "/marketplace?cat=biens-reconditionnes"
                  },
                  { 
                    title: c.home_category_3_title, 
                    desc: c.home_category_3_desc, 
                    icon: Leaf,
                    color: "bg-primary/80",
                    href: "/marketplace?cat=services-ecologiques"
                  }
                ].map((cat, i) => (

              <motion.div 
                key={i} 
                variants={item}
                className="bg-white/5 border border-white/10 p-12 rounded-[2.5rem] hover:bg-white hover:group transition-all duration-500 group"
              >
                <div className={`w-20 h-20 ${cat.color} rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500 shadow-soft`}>
                  <cat.icon className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-secondary group-hover:text-primary mb-6 transition-colors">{cat.title}</h3>
                <p className="text-base text-secondary/60 group-hover:text-primary/60 mb-10 leading-relaxed transition-colors">{cat.desc}</p>
                <Link href={cat.href} className="inline-flex items-center space-x-3 text-accent font-bold group-hover:text-primary transition-colors">
                  <span>Explorer</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trust & Roles */}
      <section className="container mx-auto px-6 py-20">
        <div className="flex flex-col lg:row items-center justify-between gap-16">
          <div className="lg:w-1/2 space-y-12">
            <h2 
              className="text-3xl md:text-5xl font-black text-primary leading-tight"
              dangerouslySetInnerHTML={{ __html: c.home_trust_title }}
            />
            <div className="space-y-8">
              <div className="flex items-start space-x-6">
                <div className="p-4 bg-primary/5 rounded-2xl">
                  <ShieldCheck className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-2">{c.home_trust_feat_1_title}</h4>
                  <p className="text-foreground/60 leading-relaxed">{c.home_trust_feat_1_desc}</p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="p-4 bg-primary/5 rounded-2xl">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-2">{c.home_trust_feat_2_title}</h4>
                  <p className="text-foreground/60 leading-relaxed">{c.home_trust_feat_2_desc}</p>
                </div>
              </div>
              <div className="flex items-start space-x-6">
                <div className="p-4 bg-primary/5 rounded-2xl">
                  <Truck className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-primary mb-2">{c.home_trust_feat_3_title}</h4>
                  <p className="text-foreground/60 leading-relaxed">{c.home_trust_feat_3_desc}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:w-5/12 grid grid-cols-2 gap-6">
            <div className="bg-primary/5 p-8 rounded-[2rem] space-y-4">
              <UserCircle2 className="w-12 h-12 text-primary" />
              <h5 className="text-lg font-bold text-primary">Acheteurs</h5>
              <p className="text-sm text-foreground/60">Industries, artisans, particuliers.</p>
            </div>
            <div className="bg-accent/10 p-8 rounded-[2rem] mt-12 space-y-4">
              <Building2 className="w-12 h-12 text-accent" />
              <h5 className="text-lg font-bold text-accent">Entreprises</h5>
              <p className="text-sm text-foreground/60">Générez des revenus de vos déchets.</p>
            </div>
            <div className="bg-primary p-8 rounded-[2rem] space-y-4">
              <Recycle className="w-12 h-12 text-secondary" />
              <h5 className="text-lg font-bold text-secondary">Recycleurs</h5>
              <p className="text-sm text-secondary/60">Trouvez vos matières premières.</p>
            </div>
            <div className="bg-primary/5 p-8 rounded-[2rem] mt-12 space-y-4">
              <Truck className="w-12 h-12 text-primary" />
              <h5 className="text-lg font-bold text-primary">Logistique</h5>
              <p className="text-sm text-foreground/60">Optimisez vos flottes.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-6 pb-20">
        <div className="bg-primary rounded-[3.5rem] p-16 md:p-24 text-center space-y-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 group-hover:scale-125 transition-transform duration-700"></div>
          <div className="relative z-10 space-y-8 max-w-4xl mx-auto">
            <h2 
              className="text-3xl md:text-5xl font-black text-secondary leading-none tracking-tighter"
              dangerouslySetInnerHTML={{ __html: c.home_cta_title }}
            />
            <p className="text-lg text-secondary/70">
              {c.home_cta_description}
            </p>
            <div className="flex flex-col sm:row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-8 pt-8">
              <Link href={user ? "/dashboard" : "/register"} className="w-full sm:w-auto bg-secondary text-primary px-12 py-5 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95">
                {user ? "Accéder à mon espace" : "Ouvrir un compte"}
              </Link>
              <Link href="/marketplace" className="w-full sm:w-auto text-secondary text-lg font-bold border-b-2 border-accent hover:border-secondary transition-colors pb-2">
                Consulter les annonces
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
