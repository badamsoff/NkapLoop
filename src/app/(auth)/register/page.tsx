'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Leaf, ArrowRight, ShieldCheck, Mail, Lock, 
  Loader2, Globe, CheckCircle2, AlertCircle,
  Building2, UserCircle2, Recycle, Truck, Landmark,
  ChevronRight, ChevronLeft
} from 'lucide-react'

type Step = 'role' | 'info'

export default function RegisterPage() {
  const [step, setStep] = useState<Step>('role')
  const [role, setRole] = useState<string>('buyer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          company_name: companyName,
          role: role,
        }
      }
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      setLoading(false)
    }
  }

  const roles = [
    { id: 'buyer', label: 'Acheteur', icon: UserCircle2, desc: 'Je souhaite acheter des ressources ou services.' },
    { id: 'seller', label: 'Vendeur', icon: Building2, desc: 'Je produis des déchets ou matières valorisables.' },
    { id: 'recycler', label: 'Recycleur', icon: Recycle, desc: 'Je transforme les matières premières.' },
    { id: 'service_provider', label: 'Prestataire', icon: Truck, desc: 'Je propose des services logistiques.' }
  ]

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left: Branding */}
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
          <h1 className="text-5xl md:text-6xl font-black leading-none tracking-tighter">
            Rejoignez <span className="text-accent italic">L'impact</span>.
          </h1>
          <p className="text-xl text-secondary/60 leading-relaxed font-medium">
            Participez à la transition écologique africaine. Valorisez vos ressources et optimisez votre supply chain.
          </p>
          
          <div className="grid grid-cols-2 gap-8 pt-12 border-t border-secondary/10">
            <div>
              <p className="text-3xl font-black text-secondary">500+</p>
              <p className="text-sm text-secondary/40 uppercase font-bold tracking-widest mt-1">Entreprises</p>
            </div>
            <div>
              <p className="text-3xl font-black text-secondary">15+</p>
              <p className="text-sm text-secondary/40 uppercase font-bold tracking-widest mt-1">Villes Actives</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-secondary/40 text-sm font-bold uppercase tracking-widest">
          © 2026 NkapLoop Technology • Douala, CM
        </div>
      </motion.section>

      {/* Right: Stepper */}
      <section className="flex flex-col items-center justify-center p-8 md:p-20 bg-background">
        <div className="w-full max-w-xl space-y-12">
          <AnimatePresence mode="wait">
            {step === 'role' && (
              <motion.div 
                key="step-role"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                  <div className="space-y-4">
                    <h2 className="text-4xl font-black text-primary tracking-tighter uppercase leading-none">Choisissez Votre <span className="text-accent">Profil</span></h2>
                    <p className="text-lg text-foreground/50 font-medium">Quelle sera votre activité principale sur la plateforme ?</p>
                  </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {roles.map((r) => (
                    <button 
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`relative p-8 rounded-[2.5rem] border-2 text-left transition-all duration-300 ${role === r.id ? 'border-primary bg-primary shadow-deep' : 'border-border/50 bg-white hover:border-primary/20 hover:shadow-soft'}`}
                    >
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-soft ${role === r.id ? 'bg-secondary text-primary' : 'bg-primary/5 text-primary'}`}>
                        <r.icon className="w-8 h-8" />
                      </div>
                      <h4 className={`text-xl font-black uppercase tracking-widest mb-2 ${role === r.id ? 'text-secondary' : 'text-primary'}`}>{r.label}</h4>
                      <p className={`text-sm font-medium ${role === r.id ? 'text-secondary/60' : 'text-foreground/50'}`}>{r.desc}</p>
                      {role === r.id && (
                        <div className="absolute top-6 right-6">
                          <CheckCircle2 className="w-8 h-8 text-accent" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setStep('info')}
                  className="w-full btn-primary !py-6 !text-xl flex items-center justify-center space-x-4 group"
                >
                  <span>Continuer</span>
                  <ChevronRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </button>

                <p className="text-center text-lg font-medium text-foreground/50">
                  Déjà inscrit ? <Link href="/login" className="text-accent font-black hover:text-primary transition-colors underline decoration-2 underline-offset-4">Se connecter</Link>
                </p>
              </motion.div>
            )}

            {step === 'info' && (
              <motion.div 
                key="step-info"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <button 
                  onClick={() => setStep('role')}
                  className="flex items-center space-x-2 text-sm font-black uppercase tracking-widest text-primary/40 hover:text-primary transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>Changer de rôle</span>
                </button>

                <div className="space-y-4">
                  <h2 className="text-4xl font-black text-primary tracking-tighter uppercase leading-none">Informations <span className="text-accent">Détaillées</span></h2>
                  <p className="text-lg text-foreground/50 font-medium">Créons votre compte professionnel en quelques secondes.</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Nom Complet</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Jean Dupont"
                        className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Entreprise</label>
                      <input 
                        type="text" 
                        required
                        placeholder="NkapLoop Sarl"
                        className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Email Pro</label>
                    <input 
                      type="email" 
                      required
                      placeholder="nom@entreprise.africa"
                      className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-sm font-black uppercase tracking-widest text-primary/60 ml-2">Mot de passe</label>
                    <input 
                      type="password" 
                      required
                      placeholder="Minimum 8 caractères"
                      className="w-full bg-white border-2 border-border/50 px-6 py-5 rounded-[2rem] text-lg focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all shadow-soft"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-start space-x-3 text-red-600">
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <p className="text-sm font-bold">{error}</p>
                    </div>
                  )}

                  <div className="pt-4">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-primary text-secondary py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4 group"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>Création...</span>
                        </>
                      ) : (
                        <>
                          <span>Finaliser l'inscription</span>
                          <CheckCircle2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <p className="text-xs text-center text-foreground/40 font-medium px-12">
                  En vous inscrivant, vous acceptez nos <Link href="#" className="underline">Conditions d'Utilisation</Link> et notre <Link href="#" className="underline">Politique de Confidentialité</Link>.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  )
}
