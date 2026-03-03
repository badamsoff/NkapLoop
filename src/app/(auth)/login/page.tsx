'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Leaf, ArrowRight, ShieldCheck, Mail, Lock, 
  Loader2, Github, Globe, CheckCircle2, AlertCircle
} from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()
  
    useEffect(() => {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) router.push('/dashboard')
      })
    }, [])

    const handleLogin = async (e: React.FormEvent) => {

    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left: Branding & Content */}
      <motion.section 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex flex-col justify-between bg-primary p-20 text-secondary relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-full h-full bg-accent/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-full h-full bg-secondary/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2"></div>
        
        <Link href="/" className="relative z-10 flex items-center space-x-3 group">
          <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
            <span className="text-primary font-black text-2xl">N</span>
          </div>
          <span className="text-3xl font-black tracking-tighter uppercase">NkapLoop</span>
        </Link>

        <div className="relative z-10 space-y-12 max-w-xl">
          <h1 className="text-7xl font-black leading-none tracking-tighter">
            Récupérez Votre <span className="text-accent italic">Valeur</span>.
          </h1>
          <p className="text-2xl text-secondary/60 leading-relaxed font-medium">
            Connectez-vous pour accéder à votre dashboard, gérer vos annonces et suivre votre impact écologique en temps réel.
          </p>
          
          <div className="space-y-8 pt-12 border-t border-secondary/10">
            <div className="flex items-center space-x-6">
              <div className="w-14 h-14 bg-secondary/5 rounded-3xl flex items-center justify-center border border-secondary/10">
                <ShieldCheck className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h4 className="text-xl font-bold">Sécurité B2B</h4>
                <p className="text-secondary/50">Transactions et données protégées par standards industriels.</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="w-14 h-14 bg-secondary/5 rounded-3xl flex items-center justify-center border border-secondary/10">
                <Globe className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h4 className="text-xl font-bold">Réseau Africain</h4>
                <p className="text-secondary/50">Plus de 2500 entreprises déjà connectées.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-secondary/40 text-sm font-bold uppercase tracking-widest">
          © 2026 NkapLoop Technology • Douala, CM
        </div>
      </motion.section>

      {/* Right: Form */}
      <section className="flex flex-col items-center justify-center p-8 md:p-20 bg-background">
        <div className="w-full max-w-md space-y-12">
          <div className="space-y-4">
            <h2 className="text-5xl font-black text-primary tracking-tighter uppercase">Bienvenue</h2>
            <p className="text-xl text-foreground/50 font-medium">Entrez vos identifiants pour continuer.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Email Professionnel</label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="email" 
                    required
                    placeholder="nom@entreprise.africa"
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between px-2">
                  <label className="text-sm font-black uppercase tracking-widest text-primary/60">Mot de passe</label>
                  <Link href="#" className="text-[10px] font-black uppercase tracking-widest text-accent hover:text-primary transition-colors">Oublié ?</Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-foreground/20 group-focus-within:text-primary transition-colors" />
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••"
                    className="w-full bg-white border-2 border-border/50 pl-16 pr-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start space-x-3 text-red-600"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-bold">{error}</p>
              </motion.div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-primary text-secondary py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4 group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span>Vérification...</span>
                </>
              ) : (
                <>
                  <span>Se connecter</span>
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="space-y-8 pt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-2 border-border/50"></div>
              </div>
              <div className="relative flex justify-center text-sm uppercase font-black tracking-widest">
                <span className="bg-background px-6 text-foreground/30">Ou continuer avec</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <button className="flex items-center justify-center space-x-3 bg-white border-2 border-border/50 py-4 rounded-2xl hover:border-primary transition-all shadow-soft group">
                <Globe className="w-5 h-5 text-foreground/40 group-hover:text-primary" />
                <span className="text-sm font-bold text-primary">Google</span>
              </button>
              <button className="flex items-center justify-center space-x-3 bg-white border-2 border-border/50 py-4 rounded-2xl hover:border-primary transition-all shadow-soft group">
                <Github className="w-5 h-5 text-foreground/40 group-hover:text-primary" />
                <span className="text-sm font-bold text-primary">GitHub</span>
              </button>
            </div>

            <p className="text-center text-lg font-medium text-foreground/50">
              Nouveau sur la plateforme ? <Link href="/register" className="text-accent font-black hover:text-primary transition-colors underline decoration-2 underline-offset-4">S'inscrire</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
