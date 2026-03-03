'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Recycle, Mail, Phone, MapPin, Linkedin, Twitter, Instagram, ArrowRight, ShieldCheck, Globe, Loader2, CheckCircle2 } from 'lucide-react'
import { useCMS } from '@/hooks/useCMS'

export default function Footer() {
  const { get } = useCMS()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const supabase = createClient()

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || loading) return

    setLoading(true)
    const { error } = await supabase
      .from('newsletter_subscriptions')
      .insert({ email })
    
    if (error) {
      if (error.code === '23505') {
        setStatus('success') // Already subscribed
      } else {
        setStatus('error')
      }
    } else {
      setStatus('success')
    }
    setLoading(false)
    setEmail('')
    setTimeout(() => setStatus('idle'), 5000)
  }

  return (
    <footer className="bg-primary pt-32 pb-16 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-accent/5 blur-[150px] -z-10 animate-pulse"></div>
      
      <div className="container mx-auto px-6 space-y-24">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-24">
            
              {/* Brand & Mission */}
              <div className="lg:col-span-5 space-y-12">
                <Link href="/" className="flex items-center space-x-4 group">
                  <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500 shadow-soft overflow-hidden">
                    {get('site_logo') ? (
                      <img src={get('site_logo')} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-primary font-black text-3xl uppercase tracking-tighter">{get('site_name', 'N')[0]}</span>
                    )}
                  </div>
                  <span className="text-4xl font-black tracking-tighter text-white uppercase leading-none">{get('site_name', 'NkapLoop')}</span>
                </Link>
                
                <p className="text-2xl text-secondary/60 font-medium leading-relaxed max-w-xl">
                  {get('site_description', 'La première marketplace africaine dédiée à l\'économie circulaire. Transformez vos déchets en ressources et votre impact en valeur économique.')}
                </p>
              </div>

            {/* Quick Links */}

          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-12">
            <div className="space-y-8">
              <h4 className="text-lg font-black uppercase tracking-widest text-accent">Navigation</h4>
                <nav className="flex flex-col space-y-4 font-bold text-secondary/50">
                  <Link href="/marketplace" className="hover:text-white transition-colors">Marketplace</Link>
                  <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
                  <Link href="/about" className="hover:text-white transition-colors">À propos</Link>
                  <Link href="/login" className="hover:text-white transition-colors">Connexion</Link>
                </nav>

            </div>

            <div className="space-y-8">
              <h4 className="text-lg font-black uppercase tracking-widest text-accent">Légal</h4>
              <nav className="flex flex-col space-y-4 font-bold text-secondary/50">
                <Link href="/privacy" className="hover:text-white transition-colors">Confidentialité</Link>
                <Link href="/terms" className="hover:text-white transition-colors">Conditions</Link>
                <Link href="/compliance" className="hover:text-white transition-colors">Conformité</Link>
              </nav>
            </div>

            <div className="col-span-2 md:col-span-1 space-y-8">
              <h4 className="text-lg font-black uppercase tracking-widest text-accent">Contact</h4>
              <div className="flex flex-col space-y-4 font-bold text-secondary/50">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-white/20" />
                  <span>{get('contact_email', 'hello@nkaploop.com')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-white/20" />
                  <span>{get('contact_phone', '+237 6XX XXX XXX')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-white/20" />
                  <span>{get('contact_address', 'Douala, Cameroun')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter / CTA */}
        <div className="bg-white/5 rounded-[4rem] p-12 md:p-20 border border-white/10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:rotate-12 transition-transform duration-1000">
             <Recycle className="w-64 h-64" />
          </div>
          <div className="space-y-6 relative z-10">
            <h3 className="text-4xl font-black uppercase tracking-tighter leading-none">Prêt à entrer dans <br /> <span className="text-accent italic">La Loop ?</span></h3>
            <p className="text-xl text-secondary/60 font-medium">Inscrivez-vous pour recevoir les meilleures offres de ressources secondaires.</p>
          </div>
          <div className="relative z-10">
             <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row gap-4">
               <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="votre@email.com" 
                className="bg-white/10 border-2 border-white/10 px-8 py-5 rounded-[2rem] flex-grow text-white focus:outline-none focus:border-accent transition-all font-bold placeholder:text-white/20"
               />
               <button 
                type="submit"
                disabled={loading}
                className="bg-white text-primary px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs flex items-center justify-center space-x-3 shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 disabled:opacity-50"
               >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : status === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : (
                    <>
                      <span>Rejoindre</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
               </button>
             </form>
             {status === 'success' && <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mt-4 ml-8">Merci ! Vous êtes bien inscrit.</p>}
             {status === 'error' && <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mt-4 ml-8">Une erreur est survenue. Veuillez réessayer.</p>}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-16 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
          <p className="text-secondary/40 font-bold uppercase tracking-widest text-[10px]">
            © {new Date().getFullYear()} {get('site_name', 'NkapLoop')}. Tous droits réservés.
          </p>
          
          <div className="flex items-center space-x-8">
            <Link href="#" className="text-secondary/20 hover:text-white transition-colors">
              <Linkedin className="w-6 h-6" />
            </Link>
            <Link href="#" className="text-secondary/20 hover:text-white transition-colors">
              <Twitter className="w-6 h-6" />
            </Link>
            <Link href="#" className="text-secondary/20 hover:text-white transition-colors">
              <Instagram className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
