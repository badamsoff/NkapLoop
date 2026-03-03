'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Recycle, ArrowLeft, Search, PackageSearch } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-12 max-w-2xl"
      >
        <div className="relative">
          <div className="text-[12rem] md:text-[18rem] font-black text-primary/5 leading-none select-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 md:w-48 md:h-48 bg-primary rounded-[3rem] md:rounded-[4rem] flex items-center justify-center shadow-deep rotate-12 animate-pulse">
              <Recycle className="w-16 h-16 md:w-24 md:h-24 text-accent" />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h1 className="text-4xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-none">
            Gisement <br /> <span className="text-accent italic">Introuvable</span>
          </h1>
          <p className="text-xl md:text-2xl text-foreground/40 font-medium uppercase tracking-widest text-xs leading-relaxed">
            La ressource que vous recherchez a été valorisée <br /> ou n'a jamais existé dans notre boucle.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
          <Link 
            href="/" 
            className="w-full sm:w-auto bg-primary text-secondary px-12 py-6 rounded-3xl text-lg font-black uppercase tracking-widest shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>Retour à l'accueil</span>
          </Link>
          <Link 
            href="/marketplace" 
            className="w-full sm:w-auto bg-white border-2 border-border px-12 py-6 rounded-3xl text-lg font-black text-primary hover:border-primary transition-all flex items-center justify-center space-x-4 shadow-soft"
          >
            <PackageSearch className="w-6 h-6" />
            <span>Explorer le gisement</span>
          </Link>
        </div>
      </motion.div>

      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 opacity-[0.02] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 border-8 border-primary rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 border-8 border-accent rounded-[5rem] rotate-45" />
      </div>
    </div>
  )
}
