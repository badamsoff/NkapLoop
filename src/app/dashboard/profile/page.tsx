'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  User, Building2, MapPin, Phone, FileText, 
  Save, ShieldCheck, Loader2, AlertCircle, CheckCircle2,
  Image as ImageIcon, Upload, Trash2
} from 'lucide-react'

  export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [formData, setFormData] = useState<Partial<Profile>>({})
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
      const [uploading, setUploading] = useState(false)
      const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    
    const supabase = createClient()
    const router = useRouter()
  
    useEffect(() => {
      async function fetchProfile() {
        try {
          const { data: { user } } = await supabase.auth.getUser()
          if (user) {
            const { data, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', user.id)
              .single()
            
            if (error) {
              console.error('Profile fetch error:', error)
              setMessage({ type: 'error', text: 'Impossible de charger le profil' })
            } else if (data) {
              setProfile(data as any)
              setFormData(data as any)
            }
          }
        } catch (err) {
          console.error('Global profile fetch error:', err)
        } finally {
          setLoading(false)
        }
      }
      fetchProfile()
    }, [])

    const handleFormChange = (field: keyof Profile, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }))
    }

    const handleUpdateProfile = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!profile) return
  
      setSaving(true)
      setMessage(null)
  
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.full_name,
          company_name: formData.company_name,
          logo_url: formData.logo_url,
          company_logo: formData.logo_url, // Sync both
          bio: formData.bio,
          description: formData.bio, // Sync both
          city: formData.city,
          phone: formData.phone,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id)
  
      if (error) {
        setMessage({ type: 'error', text: 'Erreur lors de la mise à jour : ' + error.message })
      } else {
        setMessage({ type: 'success', text: 'Profil mis à jour avec succès !' })
        setProfile({ ...profile, ...formData })
      }
      setSaving(false)
    }

    const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file || !profile) return
  
      // Vérifier la taille du fichier (Max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Le fichier est trop volumineux (max 2Mo)' })
        return
      }
  
      setUploading(true)
      setMessage(null)
  
      try {
        const fileExt = file.name.split('.').pop()
        const fileName = `logo-${Math.random().toString(36).substring(2)}.${fileExt}`
        const filePath = `${profile.id}/${fileName}`
  
        const { error: uploadError } = await supabase.storage
          .from('logos')
          .upload(filePath, file, { 
            upsert: true,
            cacheControl: '3600'
          })
  
        if (uploadError) throw uploadError
  
        const { data: { publicUrl } } = supabase.storage.from('logos').getPublicUrl(filePath)
        
        // Auto-update profile in DB
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            logo_url: publicUrl, 
            company_logo: publicUrl,
            updated_at: new Date().toISOString()
          })
          .eq('id', profile.id)
        
        if (updateError) throw updateError
  
        setProfile({ ...profile, logo_url: publicUrl, company_logo: publicUrl })
        setFormData(prev => ({ ...prev, logo_url: publicUrl, company_logo: publicUrl }))
        setMessage({ type: 'success', text: 'Logo mis à jour avec succès !' })
      } catch (error: any) {
        setMessage({ type: 'error', text: 'Erreur lors du téléchargement : ' + (error.message || 'Erreur inconnue') })
      } finally {
        setUploading(false)
      }
    }


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Chargement de votre profil...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Mon <span className="text-accent italic">Profil</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Gérez vos informations personnelles et professionnelles</p>
        </div>
      </section>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-[2rem] flex items-center space-x-4 ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'}`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          <p className="font-bold">{message.text}</p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Verification Status Card */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-[3rem] border border-border shadow-soft space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] -z-0">
              <ShieldCheck className="w-24 h-24" />
            </div>
            
            <div className="space-y-2 relative z-10 text-center">
              <div className={`w-20 h-20 mx-auto rounded-[2rem] flex items-center justify-center mb-6 shadow-inner ${
                profile?.verification_status === 'verified' ? 'bg-emerald-50 text-emerald-600' :
                profile?.verification_status === 'pending' ? 'bg-amber-50 text-amber-600' :
                'bg-slate-50 text-slate-400'
              }`}>
                <ShieldCheck className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-black text-primary uppercase tracking-tighter">Statut Vérification</h3>
              <p className={`text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full inline-block mt-2 ${
                profile?.verification_status === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                profile?.verification_status === 'pending' ? 'bg-amber-100 text-amber-700' :
                'bg-slate-100 text-slate-600'
              }`}>
                {profile?.verification_status === 'unverified' ? 'Non vérifié' :
                 profile?.verification_status === 'pending' ? 'En attente' :
                 profile?.verification_status === 'verified' ? 'Vérifié' : 'Rejeté'}
              </p>
            </div>

              <div className="pt-8 border-t border-border space-y-4">
                {profile?.verification_status === 'unverified' && (
                  <Link 
                    href="/dashboard/verification"
                    className="w-full bg-primary text-secondary py-5 rounded-[1.5rem] font-black uppercase tracking-widest text-xs shadow-soft hover:bg-accent hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Demander la vérification</span>
                  </Link>
                )}
                {profile?.verification_status === 'pending' && (
                <p className="text-xs text-center font-bold text-foreground/40 leading-relaxed italic">
                  Votre demande est en cours d'examen par notre équipe.
                </p>
              )}
              {profile?.verification_status === 'verified' && (
                <p className="text-xs text-center font-bold text-emerald-600 leading-relaxed">
                  Votre compte est certifié. Vous bénéficiez d'une visibilité accrue.
                </p>
              )}
            </div>
          </div>

          <div className="bg-primary text-white p-8 rounded-[3rem] shadow-deep space-y-6">
            <h4 className="text-lg font-black uppercase tracking-tighter">Pourquoi se vérifier ?</h4>
            <ul className="space-y-4">
              {[
                "Plus grande confiance des acheteurs",
                "Badge certifié sur vos annonces",
                "Accès prioritaire aux demandes",
                "Paiements sécurisés facilités"
              ].map((item, i) => (
                <li key={i} className="flex items-start space-x-3 text-sm font-medium text-white/70">
                  <CheckCircle2 className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleUpdateProfile} className="bg-white p-12 rounded-[4rem] border border-border shadow-soft space-y-10">
            <div className="space-y-8">
              <div className="flex items-center space-x-4 border-b border-border pb-6">
                <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-primary uppercase tracking-tighter">Informations Personnelles</h2>
                  <p className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest">Vos identifiants et coordonnées</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <User className="w-3 h-3" />
                      <span>Nom complet</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData?.full_name || ''} 
                      onChange={(e) => handleFormChange('full_name', e.target.value)}
                      className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[1.5rem] px-8 py-5 text-sm font-bold transition-all outline-none"
                      placeholder="Ex: Jean Dupont"
                    />
                  </div>

                  <div className="space-y-3 opacity-60">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Email (Non modifiable)</span>
                    </label>
                    <input 
                      type="email" 
                      value={formData?.email || ''} 
                      readOnly
                      className="w-full bg-[#f8f9fa] border-2 border-transparent rounded-[1.5rem] px-8 py-5 text-sm font-bold cursor-not-allowed outline-none"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <Phone className="w-3 h-3" />
                      <span>Téléphone</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData?.phone || ''} 
                      onChange={(e) => handleFormChange('phone', e.target.value)}
                      className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[1.5rem] px-8 py-5 text-sm font-bold transition-all outline-none"
                      placeholder="Ex: +237 6XX XX XX XX"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <MapPin className="w-3 h-3" />
                      <span>Ville / Région</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData?.city || ''} 
                      onChange={(e) => handleFormChange('city', e.target.value)}
                      className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[1.5rem] px-8 py-5 text-sm font-bold transition-all outline-none"
                      placeholder="Ex: Douala, Cameroun"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-8 pt-6">
                <div className="flex items-center space-x-4 border-b border-border pb-6">
                  <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-primary uppercase tracking-tighter">Informations Professionnelles</h2>
                    <p className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest">Identité visuelle et activité</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <Building2 className="w-3 h-3" />
                      <span>Nom de l'entreprise</span>
                    </label>
                    <input 
                      type="text" 
                      value={formData?.company_name || ''} 
                      onChange={(e) => handleFormChange('company_name', e.target.value)}
                      className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[1.5rem] px-8 py-5 text-sm font-bold transition-all outline-none"
                      placeholder="Ex: Recyclage S.A."
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                      <ImageIcon className="w-3 h-3" />
                      <span>Logo / Avatar</span>
                    </label>
                    <div className="flex items-center space-x-6">
                      <div className="w-16 h-16 bg-[#f8f9fa] rounded-2xl flex items-center justify-center border-2 border-dashed border-border overflow-hidden relative group">
                        {formData?.logo_url ? (
                          <img src={formData.logo_url} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 text-foreground/20" />
                        )}
                        {uploading && (
                          <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm flex items-center justify-center">
                            <Loader2 className="w-4 h-4 text-white animate-spin" />
                          </div>
                        )}
                      </div>
                      <div className="flex-grow space-y-2">
                        <label className="cursor-pointer bg-white border-2 border-primary/10 text-primary px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/5 transition-all flex items-center justify-center space-x-2 w-full">
                          <Upload className="w-3 h-3" />
                          <span>{uploading ? '...' : 'Changer'}</span>
                          <input type="file" className="hidden" accept="image/*" onChange={handleUploadLogo} disabled={uploading} />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 ml-4 flex items-center space-x-2">
                    <FileText className="w-3 h-3" />
                    <span>Bio / Description de votre activité</span>
                  </label>
                  <textarea 
                    rows={4}
                    value={formData?.bio || ''} 
                    onChange={(e) => handleFormChange('bio', e.target.value)}
                    className="w-full bg-[#f8f9fa] border-2 border-transparent focus:border-primary focus:bg-white rounded-[2rem] px-8 py-5 text-sm font-bold transition-all outline-none resize-none"
                    placeholder="Décrivez brièvement ce que vous faites..."
                  />
                </div>
              </div>

            <div className="pt-6 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6">
              <p className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest">
                Dernière activité : {profile?.updated_at ? new Date(profile.updated_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Inconnue'}
              </p>
              <button 
                type="submit" 
                disabled={saving}
                className="w-full md:w-auto bg-primary text-secondary px-12 py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center space-x-3"
              >
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                <span>Sauvegarder les changements</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
