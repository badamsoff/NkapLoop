'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  ShieldCheck, Upload, FileText, CheckCircle2, 
  AlertCircle, Info, Loader2, ArrowRight,
  User, Building2, Smartphone, MapPin, Search, ChevronRight
} from 'lucide-react'

export default function VerificationPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [step, setStep] = useState(1)
  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    id_card: null,
    business_license: null,
    proof_of_address: null
  })

  const supabase = createClient()

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) setProfile(data as any)
    }
    setLoading(false)
  }

  const handleFileChange = (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => ({ ...prev, [key]: e.target.files![0] }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Session expirée. Veuillez vous reconnecter.')
      setSubmitting(false)
      return
    }

    try {
      const uploadedUrls: { [key: string]: string } = {}

      for (const [key, file] of Object.entries(files)) {
        if (file) {
          // Vérifier la taille du fichier (Max 5MB pour les docs)
          if (file.size > 5 * 1024 * 1024) {
            throw new Error(`Le fichier ${key} est trop volumineux (max 5Mo)`)
          }

          const fileExt = file.name.split('.').pop()
          const fileName = `${key}-${Math.random().toString(36).substring(2)}.${fileExt}`
          const filePath = `${user.id}/${fileName}`

          const { error: uploadError } = await supabase.storage
            .from('verification-docs')
            .upload(filePath, file, { upsert: true })

          if (uploadError) throw new Error(`Erreur lors du téléchargement de ${key}: ${uploadError.message}`)

          const { data: { publicUrl } } = supabase.storage.from('verification-docs').getPublicUrl(filePath)
          uploadedUrls[key] = publicUrl
        } else {
          // Certains documents peuvent être requis
          if (key === 'id_card') throw new Error('La pièce d\'identité est obligatoire')
        }
      }

      // 1. Créer la demande de vérification
      const { error: reqError } = await supabase.from('verification_requests').insert({
        user_id: user.id,
        status: 'pending',
        documents: uploadedUrls
      })

      if (reqError) throw reqError

      // 2. Mettre à jour le statut du profil
      await supabase.from('profiles').update({
        verification_status: 'pending',
        updated_at: new Date().toISOString()
      }).eq('id', user.id)

      // 3. Notifier l'utilisateur
      await supabase.from('notifications').insert({
        user_id: user.id,
        title: 'Demande de vérification reçue',
        message: 'Votre dossier a bien été transmis. Nos équipes reviendront vers vous sous 48h.',
        type: 'info'
      })

      setStep(3) // Succès
    } catch (error: any) {
      console.error('Verification Error:', error)
      alert(error.message || 'Une erreur est survenue lors de la soumission')
    } finally {
      setSubmitting(false)
      fetchProfile()
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    )
  }

  if (profile?.verification_status === 'pending') {
    return (
      <div className="max-w-4xl mx-auto py-20">
        <div className="bg-amber-50 border-2 border-dashed border-amber-200 p-20 rounded-[4rem] text-center space-y-8 shadow-deep">
          <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-[3rem] flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-12 h-12" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-amber-900 uppercase tracking-tighter">Vérification en Cours</h2>
            <p className="text-xl font-medium text-amber-800/60 leading-relaxed max-w-xl mx-auto">
              Votre dossier de vérification est actuellement en cours d'examen par notre équipe de modération.
            </p>
          </div>
          <div className="pt-8 flex flex-col items-center space-y-4">
            <div className="flex items-center space-x-2 text-amber-700 font-black uppercase tracking-widest text-[10px]">
              <Info className="w-4 h-4" />
              <span>Délai moyen de traitement : 48h</span>
            </div>
            <button className="bg-amber-600 text-white px-12 py-6 rounded-[2rem] text-xl font-black shadow-soft hover:bg-amber-700 transition-all uppercase tracking-widest">
              Contacter le support
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (profile?.is_verified) {
    return (
      <div className="max-w-4xl mx-auto py-20">
        <div className="bg-emerald-50 border-2 border-dashed border-emerald-200 p-20 rounded-[4rem] text-center space-y-8 shadow-deep">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[3rem] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-black text-emerald-900 uppercase tracking-tighter">Profil Vérifié</h2>
            <p className="text-xl font-medium text-emerald-800/60 leading-relaxed max-w-xl mx-auto">
              Félicitations ! Votre profil est certifié. Vous bénéficiez d'une visibilité accrue et de la confiance de tous les utilisateurs.
            </p>
          </div>
          <div className="pt-8">
            <div className="inline-flex items-center space-x-3 bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-soft">
              <ShieldCheck className="w-6 h-6" />
              <span className="text-sm font-black uppercase tracking-widest text-xs">Badge Actif</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-16 pb-20">
      {/* Header */}
      <div className="space-y-6 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-3 bg-primary/5 text-primary px-6 py-2 rounded-full border border-primary/10">
          <ShieldCheck className="w-5 h-5 text-accent" />
          <span className="text-xs font-black uppercase tracking-widest">Certification de Confiance</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-primary uppercase tracking-tighter leading-tight">
          Devenez un <span className="text-accent italic">Acteur Certifié</span>
        </h1>
        <p className="text-xl text-foreground/40 font-medium leading-relaxed">
          La vérification garantit la sécurité de la plateforme et vous permet de publier des annonces sans limites.
        </p>
      </div>

      {step === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-10">
            <div className="space-y-4">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Pourquoi se vérifier ?</h3>
              <p className="text-lg text-foreground/40 font-medium">Les profils vérifiés génèrent jusqu'à 4x plus d'opportunités.</p>
            </div>
            
            <div className="space-y-6">
              {[
                { title: 'Confiance Accrue', desc: 'Badge de vérification visible sur toutes vos annonces.', icon: CheckCircle2, color: 'text-emerald-500' },
                { title: 'Paiements Sécurisés', desc: 'Accès total au système de portefeuille et aux retraits.', icon: ShieldCheck, color: 'text-accent' },
                { title: 'Support Prioritaire', desc: 'Une ligne dédiée pour toutes vos questions techniques.', icon: Smartphone, color: 'text-primary' },
              ].map((benefit, i) => (
                <div key={i} className="flex items-start space-x-6 p-6 rounded-[2rem] border border-border bg-white shadow-soft group hover:shadow-deep transition-all">
                  <div className={`w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform ${benefit.color}`}>
                    <benefit.icon className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-black text-primary uppercase">{benefit.title}</h4>
                    <p className="text-sm font-medium text-foreground/40 leading-relaxed">{benefit.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setStep(2)}
              className="w-full md:w-auto bg-primary text-secondary px-12 py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-3 uppercase tracking-widest"
            >
              <span>Commencer la vérification</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-white p-12 rounded-[4rem] border border-border shadow-deep relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 -z-0 group-hover:scale-110 transition-transform duration-1000">
              <FileText className="w-64 h-64 text-primary" />
            </div>
            <div className="relative z-10 space-y-8 text-center md:text-left">
              <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Prérequis</h3>
              <ul className="space-y-6">
                <li className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center flex-shrink-0"><User className="w-5 h-5 text-primary" /></div>
                  <span className="text-sm font-bold text-foreground/60 uppercase tracking-widest">Pièce d'identité valide (CNI/Passeport)</span>
                </li>
                <li className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center flex-shrink-0"><Building2 className="w-5 h-5 text-primary" /></div>
                  <span className="text-sm font-bold text-foreground/60 uppercase tracking-widest">Registre de commerce ou équivalent</span>
                </li>
                <li className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center flex-shrink-0"><MapPin className="w-5 h-5 text-primary" /></div>
                  <span className="text-sm font-bold text-foreground/60 uppercase tracking-widest">Justificatif de domicile récent</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-12">
          <div className="bg-white p-12 md:p-16 rounded-[4.5rem] border border-border shadow-deep space-y-16">
            <div className="flex items-center justify-between">
              <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Documents à transmettre</h3>
              <button type="button" onClick={() => setStep(1)} className="text-[10px] font-black uppercase tracking-widest text-foreground/30 hover:text-red-500 transition-colors">Annuler</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { key: 'id_card', label: 'Pièce d\'identité', icon: User },
                { key: 'business_license', label: 'Certificat Business', icon: Building2 },
                { key: 'proof_of_address', label: 'Preuve de domicile', icon: MapPin },
              ].map((doc) => (
                <div key={doc.key} className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 px-4">{doc.label}</label>
                  <div className={`relative h-64 border-2 border-dashed rounded-[2.5rem] transition-all flex flex-col items-center justify-center p-8 text-center space-y-4 cursor-pointer hover:bg-gray-50 group ${files[doc.key] ? 'border-emerald-500 bg-emerald-50' : 'border-border hover:border-primary/30'}`}>
                    <input 
                      type="file" 
                      onChange={(e) => handleFileChange(doc.key, e)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      required
                    />
                    {files[doc.key] ? (
                      <>
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center shadow-soft">
                          <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <p className="text-xs font-black text-emerald-900 truncate w-full px-4">{files[doc.key]!.name}</p>
                      </>
                    ) : (
                      <>
                        <div className="w-16 h-16 bg-gray-50 text-primary/30 rounded-[2rem] flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Upload className="w-8 h-8" />
                        </div>
                        <p className="text-xs font-bold text-foreground/40 uppercase tracking-widest">Choisir un fichier</p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-primary/5 p-8 rounded-[2.5rem] border border-primary/5 flex items-start space-x-6">
              <Info className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <p className="text-sm font-medium text-primary/70 leading-relaxed">
                Les documents transmis sont chiffrés et ne seront jamais partagés avec des tiers. Nous n'acceptons que les formats JPG, PNG et PDF de moins de 10 Mo.
              </p>
            </div>

            <button 
              disabled={submitting}
              className="w-full bg-primary text-secondary py-8 rounded-[2.5rem] text-2xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-4 disabled:opacity-50 disabled:active:scale-100"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <span className="uppercase tracking-widest">Transmission en cours...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-8 h-8" />
                  <span className="uppercase tracking-widest">Soumettre mon dossier</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {step === 3 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-20 rounded-[4.5rem] border border-border shadow-deep text-center space-y-10"
        >
          <div className="w-32 h-32 bg-emerald-100 text-emerald-600 rounded-[4rem] flex items-center justify-center mx-auto shadow-soft animate-bounce">
            <CheckCircle2 className="w-16 h-16" />
          </div>
          <div className="space-y-4">
            <h2 className="text-5xl font-black text-primary uppercase tracking-tighter leading-none">C'est Partis !</h2>
            <p className="text-2xl text-foreground/40 font-medium max-w-2xl mx-auto leading-relaxed">
              Votre demande de certification a été transmise avec succès. Nos modérateurs vont l'analyser dans les plus brefs délais.
            </p>
          </div>
          <div className="pt-10">
            <Link href="/dashboard" className="bg-primary text-secondary px-12 py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 inline-block uppercase tracking-widest">
              Retour au Dashboard
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  )
}
