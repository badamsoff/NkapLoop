'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { AlertCircle, RefreshCcw, Home } from 'lucide-react'
import Link from 'next/link'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-2 border-border/50 p-12 md:p-20 rounded-[4rem] shadow-deep max-w-2xl space-y-12 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-12 opacity-[0.03]">
          <AlertCircle className="w-64 h-64 text-red-500" />
        </div>

        <div className="space-y-8 relative z-10">
          <div className="w-24 h-24 bg-red-50 text-red-500 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-soft">
            <AlertCircle className="w-12 h-12" />
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">
              Court-Circuit <br /> <span className="text-red-500 italic">Système</span>
            </h1>
            <p className="text-xl text-foreground/40 font-medium uppercase tracking-widest text-xs leading-relaxed">
              Une erreur inattendue a interrompu le flux. <br /> Nos ingénieurs ont été notifiés.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8 relative z-10">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto bg-primary text-secondary px-12 py-6 rounded-3xl text-lg font-black uppercase tracking-widest shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4"
          >
            <RefreshCcw className="w-6 h-6" />
            <span>Réessayer le flux</span>
          </button>
          <Link 
            href="/" 
            className="w-full sm:w-auto bg-white border-2 border-border px-12 py-6 rounded-3xl text-lg font-black text-primary hover:border-primary transition-all flex items-center justify-center space-x-4 shadow-soft"
          >
            <Home className="w-6 h-6" />
            <span>Retour à la base</span>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
