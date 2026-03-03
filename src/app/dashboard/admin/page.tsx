'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Profile, Listing, Transaction, Category, ImpactStats } from '@/lib/types'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, Package, ArrowLeftRight, 
  BarChart3, Activity, ShieldCheck, 
  Search, AlertCircle,
  MoreVertical, CheckCircle2, XCircle,
    TrendingUp, Wallet, Eye, Trash2, Leaf, CircleUser,
    FileText, Layers, Loader2, Plus, MapPin, BookOpen, Mail,
    Cpu, Globe, Terminal, Zap, ShieldAlert, ChevronRight,
    MessageSquare, Bell, Calendar, UserPlus, FileEdit, Share2, Download, Upload
  } from 'lucide-react'
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { createUser } from './actions'

const data = [
  { name: 'Jan', users: 400, listings: 240, tx: 2400 },
  { name: 'Fév', users: 300, listings: 139, tx: 2210 },
  { name: 'Mar', users: 200, listings: 980, tx: 2290 },
  { name: 'Avr', users: 278, listings: 390, tx: 2000 },
  { name: 'Mai', users: 189, listings: 480, tx: 2181 },
  { name: 'Juin', users: 239, listings: 380, tx: 2500 },
]

type AdminTab = 'overview' | 'users' | 'verifications' | 'listings' | 'tx' | 'categories' | 'blogs' | 'cms' | 'logs' | 'newsletter'

export default function AdminDashboard() {
  const [users, setUsers] = useState<Profile[]>([])
  const [listings, setListings] = useState<Listing[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [logs, setLogs] = useState<any[]>([])
  const [blogs, setBlogs] = useState<any[]>([])
  const [newsletter, setNewsletter] = useState<any[]>([])
  const [siteContent, setSiteContent] = useState<any[]>([])

  const [globalImpact, setGlobalImpact] = useState<ImpactStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  
  const searchParams = useSearchParams()
  const currentTab = (searchParams.get('tab') as AdminTab) || 'overview'
  const [activeTab, setActiveTab] = useState<AdminTab>(currentTab)
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()

  useEffect(() => {
    if (currentTab !== activeTab) {
      setActiveTab(currentTab)
    }
  }, [currentTab])

  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab)
    router.push(`/dashboard/admin?tab=${tab}`)
  }
  const supabase = createClient()

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role !== 'admin') {
        router.push('/dashboard')
      }
    }
    checkAdmin()
  }, [])

    const [statsData, setStatsData] = useState<any[]>([])
    const [fetchError, setFetchError] = useState<string | null>(null)

      async function fetchData() {
        setLoading(true)
        setFetchError(null)
        
        try {
          const results = await Promise.all([
            supabase.from('profiles').select('*').order('created_at', { ascending: false }),
            supabase.from('listings').select('*, profiles!seller_id(*), categories!category_id(*)').order('created_at', { ascending: false }),
            supabase.from('transactions').select('*, listings!listing_id(*), profiles!buyer_id(*)').order('created_at', { ascending: false }),
            supabase.from('categories').select('*').order('name'),
            supabase.from('system_logs').select('*, profiles!user_id(full_name)').order('created_at', { ascending: false }).limit(50),
            supabase.from('blogs').select('*, profiles!author_id(full_name)').order('created_at', { ascending: false }),
            supabase.from('impact_stats').select('*').is('user_id', null).maybeSingle(),
            supabase.from('site_content').select('*').order('key'),
            supabase.from('newsletter_subscriptions').select('*').order('created_at', { ascending: false })
          ])

          const [
            { data: userData, error: userError },
            { data: listData, error: listError },
            { data: txData, error: txError },
            { data: catData, error: catError },
            { data: logData, error: logError },
            { data: blogData, error: blogError },
            { data: impactData, error: impactError },
            { data: contentData, error: contentError },
            { data: newsletterData, error: newsletterError }
          ] = results

            if (userError) {
              console.error('User fetch error details:', {
                message: userError.message,
                code: userError.code,
                details: userError.details,
                hint: userError.hint
              })
              setFetchError(`Erreur lors du chargement des utilisateurs: ${userError.message}`)
            }
            if (userData) setUsers(userData as any)
            
            if (listError) {
              console.error('Listing fetch error details:', {
                message: listError.message,
                code: listError.code,
                details: listError.details,
                hint: listError.hint
              })
            }
            if (listData) setListings(listData as any)
            
            if (txError) {
              console.error('Transaction fetch error details:', {
                message: txError.message,
                code: txError.code,
                details: txError.details,
                hint: txError.hint
              })
            }
          if (txData) {
            setTransactions(txData as any)
            const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
            const monthly = txData.reduce((acc: any, tx: any) => {
              const month = months[new Date(tx.created_at).getMonth()]
              acc[month] = (acc[month] || 0) + (tx.price || 0)
              return acc
            }, {})
            
            const chartData = months.slice(0, new Date().getMonth() + 1).map(m => ({
              name: m,
              tx: monthly[m] || 0
            }))
            setStatsData(chartData)
          }
          
          if (catError) console.error('Category fetch error:', catError)
          if (catData) setCategories(catData as any)
          
          if (logError) console.error('Log fetch error:', logError)
          if (logData) setLogs(logData as any)
          
          if (blogError) console.error('Blog fetch error:', blogError)
          if (blogData) setBlogs(blogData as any)
          
            if (impactError) {
              console.error('Impact fetch error details:', {
                message: impactError.message,
                code: impactError.code,
                details: impactError.details,
                hint: impactError.hint
              })
            }
            if (impactData) setGlobalImpact(impactData as any)
          
          if (contentError) console.error('Content fetch error:', contentError)
          if (contentData) setSiteContent(contentData)
          
          if (newsletterError) console.error('Newsletter fetch error:', newsletterError)
          if (newsletterData) setNewsletter(newsletterData)
          
        } catch (err: any) {
          console.error('Global fetch error:', err)
          setFetchError(`Une erreur critique est survenue: ${err.message || 'Erreur inconnue'}`)
        } finally {
          setLoading(false)
        }
      }


  const handleUpdateContent = async (key: string, content: string) => {
    setProcessing(key)
    const { error } = await supabase
      .from('site_content')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('key', key)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setProcessing('site_logo')
    const fileExt = file.name.split('.').pop()
    const fileName = `logo-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('site')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Upload error:', uploadError)
      alert('Erreur lors de l\'upload du logo')
      setProcessing(null)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('site')
      .getPublicUrl(filePath)

    const { error: updateError } = await supabase
      .from('site_content')
      .update({ content: publicUrl, updated_at: new Date().toISOString() })
      .eq('key', 'site_logo')

    if (!updateError) {
      await fetchData()
    } else {
      console.error('Update error:', updateError)
    }
    setProcessing(null)
  }

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setProcessing(key)
    const fileExt = file.name.split('.').pop()
    const fileName = `${key}-${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('site')
      .upload(filePath, file)

    if (uploadError) {
      console.error('Upload error:', uploadError)
      alert('Erreur lors de l\'upload de l\'image')
      setProcessing(null)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('site')
      .getPublicUrl(filePath)

    const { error: updateError } = await supabase
      .from('site_content')
      .update({ content: publicUrl, updated_at: new Date().toISOString() })
      .eq('key', key)

    if (!updateError) {
      await fetchData()
    } else {
      console.error('Update error:', updateError)
    }
    setProcessing(null)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!confirm(`Changer le rôle vers ${newRole} ?`)) return
    setProcessing(userId)
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const handleVerifyUser = async (userId: string, status: 'verified' | 'rejected') => {
    setProcessing(userId)
    const { error } = await supabase
      .from('profiles')
      .update({ 
        verification_status: status,
        is_verified: status === 'verified'
      })
      .eq('id', userId)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('system_logs').insert({
        user_id: user?.id,
        action: `verification_${status}`,
        details: { target_user_id: userId }
      })
      await fetchData()
    }
    setProcessing(null)
  }

  const handleUpdateListingStatus = async (listingId: string, status: string) => {
    setProcessing(listingId)
    const { error } = await supabase
      .from('listings')
      .update({ status })
      .eq('id', listingId)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('system_logs').insert({
        user_id: user?.id,
        action: `listing_status_${status}`,
        details: { listing_id: listingId }
      })
      await fetchData()
    }
    setProcessing(null)
  }

  const handleBanUser = async (userId: string, isBanned: boolean) => {
    if (!confirm(isBanned ? 'Bannir cet utilisateur ?' : 'Débannir cet utilisateur ?')) return
    setProcessing(userId)
    const { error } = await supabase
      .from('profiles')
      .update({ is_banned: isBanned })
      .eq('id', userId)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      await supabase.from('system_logs').insert({
        user_id: user?.id,
        action: isBanned ? 'user_banned' : 'user_unbanned',
        details: { target_user_id: userId }
      })
      await fetchData()
    }
    setProcessing(null)
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Supprimer définitivement cet utilisateur ? Cette action est irréversible.')) return
    setProcessing(userId)
    
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Supprimer cette annonce ?')) return
    setProcessing(listingId)
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', listingId)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const [showCatModal, setShowCatModal] = useState(false)
  const [editingCat, setEditingCat] = useState<any>(null)
  const [catForm, setCatForm] = useState({ name: '', type: 'material' })

  const handleSaveCategory = async () => {
    setProcessing('save-cat')
    let error
    if (editingCat) {
      const { error: err } = await supabase
        .from('categories')
        .update(catForm)
        .eq('id', editingCat.id)
      error = err
    } else {
      const { error: err } = await supabase
        .from('categories')
        .insert([catForm])
      error = err
    }

    if (!error) {
      await fetchData()
      setShowCatModal(false)
      setEditingCat(null)
      setCatForm({ name: '', type: 'material' })
    }
    setProcessing(null)
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return
    setProcessing(id)
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const [showBlogModal, setShowBlogModal] = useState(false)
  const [showUserModal, setShowUserModal] = useState(false)
  const [editingBlog, setEditingBlog] = useState<any>(null)
  const [userForm, setUserForm] = useState({
    email: '',
    password: '',
    full_name: '',
    company_name: '',
    role: 'buyer',
    city: ''
  })

  const handleSaveUser = async () => {
    setProcessing('save-user')
    const result = await createUser(userForm)
    if (result.success) {
      await fetchData()
      setShowUserModal(false)
      setUserForm({ email: '', password: '', full_name: '', company_name: '', role: 'buyer', city: '' })
    } else {
      alert(result.error || 'Erreur lors de la création')
    }
    setProcessing(null)
  }
  const [blogForm, setBlogForm] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    category: '',
    image_url: ''
  })

  const handleSaveBlog = async () => {
    setProcessing('save-blog')
    const { data: { user } } = await supabase.auth.getUser()
    
    const blogData = {
      ...blogForm,
      author_id: user?.id,
      updated_at: new Date().toISOString()
    }

    let error
    if (editingBlog) {
      const { error: err } = await supabase
        .from('blogs')
        .update(blogData)
        .eq('id', editingBlog.id)
      error = err
    } else {
      const { error: err } = await supabase
        .from('blogs')
        .insert([blogData])
      error = err
    }

    if (!error) {
      await fetchData()
      setShowBlogModal(false)
      setEditingBlog(null)
      setBlogForm({ title: '', slug: '', content: '', excerpt: '', category: '', image_url: '' })
    }
    setProcessing(null)
  }

  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Supprimer cet article ?')) return
    setProcessing(id)
    const { error } = await supabase
      .from('blogs')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const handleDeleteNewsletter = async (id: string) => {
    if (!confirm('Supprimer cet abonné ?')) return
    setProcessing(id)
    const { error } = await supabase
      .from('newsletter_subscriptions')
      .delete()
      .eq('id', id)

    if (!error) {
      await fetchData()
    }
    setProcessing(null)
  }

  const quickStats = [
    { label: 'Utilisateurs', value: users.length, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Transactions', value: transactions.length, icon: ArrowLeftRight, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Volume d\'Affaires', value: `${transactions.reduce((acc, curr) => acc + (curr.price || 0), 0).toLocaleString()} FCFA`, icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Taux de Conversion', value: '64%', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  const navItems = [
    { id: 'overview', label: 'Centre de Contrôle', icon: Cpu, desc: 'Indicateurs clés' },
    { id: 'users', label: 'Utilisateurs', icon: Users, desc: 'Gestion des comptes' },
    { id: 'verifications', label: 'Vérifications', icon: ShieldCheck, desc: 'Validation entreprises' },
    { id: 'listings', label: 'Marché', icon: Package, desc: 'Modération annonces' },
    { id: 'tx', label: 'Finances', icon: ArrowLeftRight, desc: 'Suivi transactions' },
    { id: 'categories', label: 'Inventaire', icon: Layers, desc: 'Structure catégories' },
    { id: 'blogs', label: 'Contenu Blog', icon: BookOpen, desc: 'Articles et actualités' },
    { id: 'newsletter', label: 'Marketing', icon: Mail, desc: 'Base newsletter' },
    { id: 'cms', label: 'CMS / Site', icon: FileText, desc: 'Textes et médias' },
    { id: 'logs', label: 'Journal Système', icon: Terminal, desc: 'Sécurité et audit' }
  ]

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 space-y-6">
        <Loader2 className="w-16 h-16 text-primary animate-spin" />
        <p className="text-xl font-black text-primary animate-pulse uppercase tracking-widest">Initialisation de la console...</p>
      </div>
    )
  }

  const getCMSLabel = (key: string) => {
    const labels: Record<string, string> = {
      home_hero_badge: 'Badge Hero (Accueil)',
      home_hero_title: 'Titre Hero (Accueil)',
      home_hero_description: 'Description Hero (Accueil)',
      home_stats_recycleurs: 'Stats Recycleurs',
      home_stats_tonnes: 'Stats Tonnes Recyclées',
      home_stats_impact: 'Stats Impact Carbone',
      home_infrastructure_title: 'Titre Infrastructure',
      home_infrastructure_description: 'Description Infrastructure',
      home_cta_title: 'Titre Appel à l\'action',
      home_cta_description: 'Description Appel à l\'action',
      about_hero_title: 'Titre Hero (À propos)',
      about_hero_description: 'Description Hero (À propos)',
      about_vision_title: 'Titre Vision',
      about_vision_text_1: 'Texte Vision 1',
      about_vision_text_2: 'Texte Vision 2',
      home_hero_image_url: 'URL Image Hero',
      home_featured_listing_title: 'Titre Annonce Vedette',
      home_featured_listing_badge: 'Badge Annonce Vedette',
      home_featured_listing_price: 'Prix Annonce Vedette',
      home_featured_listing_location: 'Localisation Annonce Vedette',
      home_trust_title: 'Titre Section Confiance',
      home_trust_feat_1_title: 'Titre Confiance 1',
      home_trust_feat_1_desc: 'Description Confiance 1',
      home_trust_feat_2_title: 'Titre Confiance 2',
      home_trust_feat_2_desc: 'Description Confiance 2',
      home_trust_feat_3_title: 'Titre Confiance 3',
      home_trust_feat_3_desc: 'Description Confiance 3',
      home_category_1_title: 'Titre Catégorie 1',
      home_category_1_desc: 'Description Catégorie 1',
      home_category_2_title: 'Titre Catégorie 2',
      home_category_2_desc: 'Description Catégorie 2',
      home_category_3_title: 'Titre Catégorie 3',
      home_category_3_desc: 'Description Catégorie 3',
      home_stats_title: 'Titre Section Stats',
      home_stats_desc: 'Description Section Stats',
      home_process_title: 'Titre Section Processus',
      home_process_step_1_title: 'Etape 1 Titre',
      home_process_step_1_desc: 'Etape 1 Description',
      home_process_step_2_title: 'Etape 2 Titre',
      home_process_step_2_desc: 'Etape 2 Description',
      home_process_step_3_title: 'Etape 3 Titre',
      home_process_step_3_desc: 'Etape 3 Description',
      about_mission_title: 'Titre Mission',
      about_mission_text: 'Texte Mission',
      about_values_title: 'Titre Valeurs',
      about_values_text: 'Texte Valeurs',
      footer_about_text: 'Texte Footer (À propos)',
      footer_contact_email: 'Email de contact Footer',
      footer_contact_phone: 'Téléphone de contact Footer',
      footer_address: 'Adresse Footer',
      site_name: 'Nom du Site',
      site_logo: 'URL du Logo',
      site_description: 'Description du Site',
      contact_email: 'Email de Contact Général',
      contact_phone: 'Téléphone de Contact Général',
      contact_address: 'Adresse de Contact Générale',
    }
    return labels[key] || key.replace(/_/g, ' ').toUpperCase()
  }

  const groupedCMS = siteContent.reduce((acc: any, item) => {
    const group = item.key.split('_')[0]
    if (!acc[group]) acc[group] = []
    acc[group].push(item)
    return acc
  }, {})

  return (
    <div className="space-y-12 pb-20">
      {/* Header */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-4 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tighter uppercase leading-none">
            Console de <span className="text-accent italic">Commandement</span>
          </h1>
          <p className="text-xl text-foreground/40 font-bold uppercase tracking-widest text-xs">Pilotage Stratégique de NkapLoop</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-amber-50 px-6 py-4 rounded-2xl border border-amber-100 flex items-center space-x-3">
            <Zap className="w-5 h-5 text-amber-600 fill-amber-600" />
            <span className="text-[10px] font-black uppercase tracking-widest text-amber-900">
              {users.filter(u => u.verification_status === 'pending').length} alertes en attente
            </span>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {quickStats.map((stat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[3rem] border border-border shadow-soft space-y-6 group hover:shadow-deep transition-all relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] -z-0">
              <stat.icon className="w-16 h-16" />
            </div>
            <div className="flex items-center justify-between relative z-10">
              <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                <stat.icon className="w-7 h-7" />
              </div>
              <div className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600">
                +12%
              </div>
            </div>
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">{stat.label}</p>
              <p className="text-3xl font-black text-primary">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </section>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'overview' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-12 rounded-[4rem] border border-border shadow-soft space-y-10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Analyse de Performance</h3>
                    <div className="flex items-center space-x-2 bg-primary/5 p-1 rounded-2xl border border-primary/10">
                      <button className="px-6 py-2 bg-white rounded-xl shadow-soft text-[10px] font-black text-primary uppercase tracking-widest">Transactions</button>
                      <button className="px-6 py-2 text-[10px] font-black text-primary/40 uppercase tracking-widest">Utilisateurs</button>
                    </div>
                  </div>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={statsData.length > 0 ? statsData : data}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#064e3b" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#064e3b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#94a3b8' }} dx={-10} />
                        <Tooltip contentStyle={{ borderRadius: '32px', border: 'none', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.1)', padding: '24px' }} />
                        <Area type="monotone" dataKey="tx" stroke="#064e3b" strokeWidth={5} fillOpacity={1} fill="url(#colorValue)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-8">
                   <div className="bg-primary text-white p-10 rounded-[4rem] flex flex-col justify-between relative overflow-hidden shadow-deep h-1/2">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Leaf className="w-32 h-32 text-accent" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-secondary/40 relative z-10">Total Recyclé</p>
                      <div className="space-y-2 relative z-10">
                        <p className="text-5xl font-black text-accent">{globalImpact?.total_tonnes_recycled || '1.2k'} <span className="text-xl">Tonnes</span></p>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-accent w-[75%] rounded-full" />
                        </div>
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-secondary/20 relative z-10">Impact National</p>
                   </div>
                   <div className="bg-accent text-white p-10 rounded-[4rem] flex flex-col justify-between relative overflow-hidden shadow-deep h-1/2">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Globe className="w-32 h-32 text-primary" />
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-primary/40 relative z-10">CO₂ Évité</p>
                      <div className="space-y-2 relative z-10">
                        <p className="text-5xl font-black text-primary">{globalImpact?.total_co2_avoided_kg || '850'} <span className="text-xl">Kg</span></p>
                        <div className="h-2 bg-primary/10 rounded-full overflow-hidden">
                          <div className="h-full bg-primary w-[60%] rounded-full" />
                        </div>
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-primary/20 relative z-10">Equiv. 150 arbres</p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-[4rem] border border-border shadow-soft space-y-8">
                  <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Flux d'Activité Récent</h3>
                  <div className="space-y-4">
                     {logs.slice(0, 5).map((log, i) => (
                       <div key={i} className="flex items-center justify-between p-6 bg-gray-50 border border-border rounded-3xl hover:bg-white hover:shadow-soft transition-all group">
                          <div className="flex items-center space-x-5">
                             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                               log.action.includes('error') ? 'bg-red-50 text-red-500' : 
                               'bg-emerald-50 text-emerald-500'
                             }`}>
                                <Activity className="w-6 h-6" />
                             </div>
                             <div>
                                <p className="text-sm font-black text-primary uppercase tracking-tight">{log.action}</p>
                                <p className="text-[10px] font-bold text-primary/30 uppercase tracking-widest">Par {log.profiles?.full_name || 'Système'} • {formatDistanceToNow(new Date(log.created_at), { addSuffix: true, locale: fr })}</p>
                             </div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-primary/10 group-hover:text-primary transition-colors" />
                       </div>
                     ))}
                  </div>
                </div>

                <div className="bg-white p-10 rounded-[4rem] border border-border shadow-soft space-y-8">
                  <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Vérifications</h3>
                  <div className="space-y-4">
                     {users.filter(u => u.verification_status === 'pending').slice(0, 3).map((user, i) => (
                       <div key={i} className="p-6 bg-red-50 border border-red-100 rounded-3xl space-y-4">
                          <div className="flex items-center space-x-3 text-red-600">
                             <ShieldAlert className="w-5 h-5" />
                             <span className="text-[10px] font-black uppercase tracking-widest">En attente</span>
                          </div>
                          <p className="text-xs font-bold text-red-800 leading-relaxed uppercase tracking-widest">
                            {user.company_name || user.full_name}
                          </p>
                            <button onClick={() => handleTabChange('verifications')} className="w-full py-4 bg-red-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-soft hover:bg-red-700 transition-colors">Traiter</button>
                       </div>
                     ))}
                     {users.filter(u => u.verification_status === 'pending').length === 0 && (
                       <div className="text-center py-12 space-y-4">
                          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                          <p className="text-xs font-bold text-primary/30 uppercase tracking-widest">Aucune demande</p>
                       </div>
                     )}
                  </div>
                </div>
              </div>
            </div>
          )}

            {/* User Management View */}
            {activeTab === 'users' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                 <div className="p-10 border-b border-border bg-gray-50/50 flex flex-col md:flex-row items-center justify-between gap-6">
                   <div className="relative w-full md:w-96">
                     <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-primary/30" />
                     <input 
                       type="text" 
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       placeholder="Rechercher un utilisateur..." 
                       className="w-full bg-white border border-border px-14 py-4 rounded-2xl text-sm font-bold focus:outline-none focus:border-primary transition-all shadow-inner" 
                     />
                   </div>
                     <button 
                       onClick={() => setShowUserModal(true)}
                       className="bg-primary text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all flex items-center gap-3"
                     >
                       <UserPlus className="w-5 h-5" />
                       <span>Ajouter</span>
                     </button>

                 </div>
                 <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead>
                       <tr className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-primary/40 border-b border-border">
                         <th className="px-10 py-8">Identité</th>
                         <th className="px-10 py-8">Rôle & Statut</th>
                         <th className="px-10 py-8">Localisation</th>
                         <th className="px-10 py-8 text-right">Actions</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {users.filter(u => 
                         u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
                       ).map((user) => (
                         <tr key={user.id} className="hover:bg-primary/5 transition-colors">
                           <td className="px-10 py-8">
                             <div className="flex items-center space-x-5">
                               <div className="w-14 h-14 bg-primary text-secondary rounded-2xl flex items-center justify-center font-black text-xl shadow-soft">
                                 {user.company_name?.[0] || user.full_name?.[0]}
                               </div>
                               <div>
                                 <p className="text-lg font-black text-primary">{user.company_name || user.full_name}</p>
                                 <p className="text-[10px] text-foreground/40 font-black uppercase tracking-widest">{user.email}</p>
                               </div>
                             </div>
                           </td>
                             <td className="px-10 py-8">
                               <div className="flex items-center space-x-3">
                                   <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${
                                     user.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' :
                                     user.role === 'recycler' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                     user.role === 'seller' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                     user.role === 'collector' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                     user.role === 'service_provider' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                     'bg-gray-50 text-gray-500 border-gray-100'
                                   }`}>
                                     {user.role === 'buyer' ? '🛍️ Acheteur' : 
                                      user.role === 'seller' ? '💰 Vendeur' : 
                                      user.role === 'collector' ? '🚛 Collecteur' :
                                      user.role === 'recycler' ? '♻️ Recycleur' : 
                                      user.role === 'service_provider' ? '🛠️ Prestataire' : 
                                      '🛡️ Admin'}
                                   </span>
                                 {user.is_verified && <ShieldCheck className="w-4 h-4 text-accent" />}
                               </div>
                             </td>
                           <td className="px-10 py-8 text-xs font-bold text-primary uppercase tracking-widest">{user.city || 'Non renseigné'}</td>
                           <td className="px-10 py-8 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <button 
                                  onClick={() => handleBanUser(user.id, !user.is_banned)}
                                  className={`p-3 rounded-xl transition-all ${user.is_banned ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}
                                >
                                  {user.is_banned ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                                </button>
                                <button onClick={() => handleDeleteUser(user.id)} className="p-3 bg-gray-100 text-gray-400 hover:text-red-600 rounded-xl transition-all">
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
              </div>
            )}

            {/* Verifications Management */}
            {activeTab === 'verifications' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {users.filter(u => u.verification_status === 'pending').length > 0 ? (
                  users.filter(u => u.verification_status === 'pending').map((user) => (
                    <div key={user.id} className="bg-white p-10 rounded-[4rem] border border-border shadow-soft space-y-8 group hover:shadow-deep transition-all">
                      <div className="flex items-center justify-between">
                         <div className="w-20 h-20 bg-primary/5 rounded-[2.5rem] flex items-center justify-center">
                            <ShieldAlert className="w-10 h-10 text-primary/20" />
                         </div>
                         <div className="text-right">
                           <p className="text-[10px] font-black uppercase tracking-widest text-primary/30">Demande le</p>
                           <p className="text-xs font-bold text-primary">{new Date(user.created_at).toLocaleDateString()}</p>
                         </div>
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-2xl font-black text-primary uppercase tracking-tighter leading-tight">{user.company_name || user.full_name}</h3>
                        <p className="text-sm font-medium text-foreground/50">{user.email}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl border border-border">
                          <p className="text-[10px] font-black uppercase tracking-widest text-primary/30 mb-1">Ville</p>
                          <p className="text-xs font-black text-primary">{user.city || 'N/A'}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl border border-border">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary/30 mb-1">Rôle</p>
                            <p className="text-xs font-black text-primary uppercase tracking-widest">
                              {user.role === 'buyer' ? 'Acheteur' : 
                               user.role === 'seller' ? 'Vendeur' : 
                               user.role === 'collector' ? 'Collecteur' :
                               user.role === 'recycler' ? 'Recycleur' : 
                               user.role === 'service_provider' ? 'Prestataire' : 
                               'Admin'}
                            </p>
                        </div>
                      </div>
                      <div className="flex gap-4 pt-4">
                        <button 
                          onClick={() => handleVerifyUser(user.id, 'verified')}
                          disabled={processing === user.id}
                          className="flex-grow py-4 bg-accent text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-soft hover:shadow-deep transition-all flex items-center justify-center gap-2"
                        >
                          {processing === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Approuver
                        </button>
                        <button 
                          onClick={() => handleVerifyUser(user.id, 'rejected')}
                          disabled={processing === user.id}
                          className="px-6 py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all"
                        >
                          Rejeter
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-40 text-center space-y-8">
                     <div className="w-32 h-32 bg-emerald-50 rounded-[4rem] flex items-center justify-center mx-auto text-emerald-200">
                        <ShieldCheck className="w-16 h-16" />
                     </div>
                     <div className="space-y-2">
                        <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">Tout est vérifié !</h3>
                        <p className="text-sm font-bold text-primary/30 uppercase tracking-widest">Aucune demande en attente actuellement.</p>
                     </div>
                  </div>
                )}
              </div>
            )}

            {/* Listings Management */}
            {activeTab === 'listings' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                <div className="p-10 border-b border-border bg-gray-50/50 flex flex-col md:flex-row items-center justify-between gap-6">
                   <div className="flex items-center space-x-2">
                      <button className="px-6 py-2.5 bg-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-soft">Toutes</button>
                      <button className="px-6 py-2.5 bg-white text-primary/40 rounded-xl text-[10px] font-black uppercase tracking-widest hover:text-primary transition-colors">En attente</button>
                   </div>
                   <div className="relative w-full md:w-96">
                     <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-primary/30" />
                     <input 
                       type="text" 
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                       placeholder="Rechercher une annonce..." 
                       className="w-full bg-white border border-border px-14 py-4 rounded-2xl text-sm font-bold focus:outline-none focus:border-primary transition-all shadow-inner" 
                     />
                   </div>
                 </div>
                 <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead>
                       <tr className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-primary/40 border-b border-border">
                         <th className="px-10 py-8">Annonce</th>
                         <th className="px-10 py-8">Vendeur</th>
                         <th className="px-10 py-8">Prix / Statut</th>
                         <th className="px-10 py-8 text-right">Actions</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {listings.filter(l => 
                         l.title?.toLowerCase().includes(searchTerm.toLowerCase())
                       ).map((listing) => (
                         <tr key={listing.id} className="hover:bg-primary/5 transition-colors group">
                           <td className="px-10 py-8">
                             <div className="flex items-center space-x-6">
                               <div className="w-20 h-16 bg-primary/5 rounded-2xl overflow-hidden border border-border">
                                 {listing.images?.[0] ? <img src={listing.images[0]} alt="" className="w-full h-full object-cover" /> : <Package className="w-6 h-6 text-primary/10 m-auto mt-5" />}
                               </div>
                               <div>
                                 <p className="text-lg font-black text-primary leading-tight">{listing.title}</p>
                                 <p className="text-[10px] font-bold text-accent uppercase tracking-widest mt-1">{(listing as any).categories?.name || 'Général'}</p>
                               </div>
                             </div>
                           </td>
                           <td className="px-10 py-8">
                             <p className="text-sm font-bold text-primary">{(listing as any).profiles?.company_name || (listing as any).profiles?.full_name}</p>
                           </td>
                           <td className="px-10 py-8">
                             <div className="space-y-2">
                               <p className="text-sm font-black text-primary uppercase">{listing.price?.toLocaleString()} FCFA</p>
                               <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                                 listing.status === 'published' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                 listing.status === 'draft' ? 'bg-gray-50 text-gray-400 border-gray-100' :
                                 'bg-amber-50 text-amber-600 border-amber-100'
                               }`}>
                                 {listing.status === 'published' ? 'En ligne' : listing.status === 'draft' ? 'Brouillon' : 'Vendu'}
                               </span>
                             </div>
                           </td>
                           <td className="px-10 py-8 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                {listing.status !== 'published' && (
                                  <button 
                                    onClick={() => handleUpdateListingStatus(listing.id, 'published')}
                                    className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"
                                  >
                                    <CheckCircle2 className="w-5 h-5" />
                                  </button>
                                )}
                                <button onClick={() => handleDeleteListing(listing.id)} className="p-3 bg-gray-50 text-gray-400 hover:text-red-600 rounded-xl transition-all">
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
              </div>
            )}

            {/* Categories Management */}
            {activeTab === 'categories' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                <div className="p-10 border-b border-border bg-gray-50/50 flex items-center justify-between">
                  <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Structure de l'Inventaire</h3>
                  <button 
                    onClick={() => {
                      setEditingCat(null)
                      setCatForm({ name: '', type: 'material' })
                      setShowCatModal(true)
                    }}
                    className="bg-primary text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all flex items-center gap-3"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Nouvelle Catégorie</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-10">
                  {categories.map((cat) => (
                    <div key={cat.id} className="p-8 bg-gray-50 border border-border rounded-[3rem] space-y-6 group hover:bg-white hover:shadow-soft transition-all">
                       <div className="flex items-center justify-between">
                          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-soft text-primary">
                             <Layers className="w-8 h-8" />
                          </div>
                          <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button 
                               onClick={() => {
                                 setEditingCat(cat)
                                 setCatForm({ name: cat.name, type: cat.type || 'material' })
                                 setShowCatModal(true)
                               }}
                               className="p-3 bg-white text-primary rounded-xl shadow-soft hover:bg-primary hover:text-white transition-all"
                             >
                               <FileEdit className="w-4 h-4" />
                             </button>
                             <button onClick={() => handleDeleteCategory(cat.id)} className="p-3 bg-white text-red-500 rounded-xl shadow-soft hover:bg-red-500 hover:text-white transition-all">
                               <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                       <div className="space-y-1">
                          <h4 className="text-xl font-black text-primary uppercase tracking-tighter leading-tight">{cat.name}</h4>
                          <span className="text-[10px] font-black uppercase tracking-widest text-accent bg-accent/5 px-3 py-1 rounded-full">{cat.type || 'material'}</span>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blogs Management */}
            {activeTab === 'blogs' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                <div className="p-10 border-b border-border bg-gray-50/50 flex items-center justify-between">
                  <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Studio Éditorial</h3>
                  <button 
                    onClick={() => {
                      setEditingBlog(null)
                      setBlogForm({ title: '', slug: '', content: '', excerpt: '', category: 'Actualités', image_url: '' })
                      setShowBlogModal(true)
                    }}
                    className="bg-primary text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all flex items-center gap-3"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Nouvel Article</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-10">
                  {blogs.map((blog) => (
                    <div key={blog.id} className="bg-gray-50 border border-border rounded-[3rem] overflow-hidden group hover:bg-white hover:shadow-deep transition-all flex flex-col md:flex-row">
                       <div className="w-full md:w-48 h-48 md:h-auto bg-primary/10 relative">
                          {blog.image_url && <img src={blog.image_url} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />}
                          <div className="absolute top-4 left-4 bg-accent text-white px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">{blog.category}</div>
                       </div>
                       <div className="p-8 flex-grow space-y-6">
                          <div className="space-y-2">
                             <p className="text-[9px] font-black uppercase tracking-widest text-primary/30">{new Date(blog.created_at).toLocaleDateString()}</p>
                             <h4 className="text-xl font-black text-primary leading-tight uppercase tracking-tighter">{blog.title}</h4>
                             <p className="text-xs text-foreground/40 font-medium line-clamp-2">{blog.excerpt}</p>
                          </div>
                          <div className="flex items-center justify-between pt-4 border-t border-border">
                             <div className="flex items-center space-x-2">
                                <div className="w-6 h-6 bg-primary rounded-full" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">{blog.profiles?.full_name || 'Admin'}</span>
                             </div>
                             <div className="flex gap-2">
                                <button 
                                  onClick={() => {
                                    setEditingBlog(blog)
                                    setBlogForm({ 
                                      title: blog.title, 
                                      slug: blog.slug, 
                                      content: blog.content, 
                                      excerpt: blog.excerpt, 
                                      category: blog.category, 
                                      image_url: blog.image_url 
                                    })
                                    setShowBlogModal(true)
                                  }}
                                  className="p-3 bg-white text-primary rounded-xl shadow-soft hover:bg-primary hover:text-white transition-all"
                                >
                                  <FileEdit className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteBlog(blog.id)} className="p-3 bg-white text-red-500 rounded-xl shadow-soft hover:bg-red-500 hover:text-white transition-all">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                             </div>
                          </div>
                       </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Newsletter / Marketing */}
            {activeTab === 'newsletter' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                 <div className="p-10 border-b border-border bg-gray-50/50 flex flex-col md:flex-row items-center justify-between gap-6">
                   <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Base Marketing</h3>
                   <div className="flex items-center gap-4">
                     <button className="bg-primary text-white px-8 py-4 rounded-2xl text-xs font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all flex items-center gap-3">
                       <Download className="w-5 h-5" />
                       <span>Exporter CSV</span>
                     </button>
                   </div>
                 </div>
                 <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead>
                       <tr className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-primary/40 border-b border-border">
                         <th className="px-10 py-8">E-mail</th>
                         <th className="px-10 py-8">Date d'inscription</th>
                         <th className="px-10 py-8">Statut</th>
                         <th className="px-10 py-8 text-right">Actions</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {newsletter.map((sub) => (
                         <tr key={sub.id} className="hover:bg-primary/5 transition-colors">
                           <td className="px-10 py-8 font-black text-primary">{sub.email}</td>
                           <td className="px-10 py-8 text-xs font-bold text-primary/40">{new Date(sub.created_at).toLocaleDateString()}</td>
                           <td className="px-10 py-8">
                             <span className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100">Actif</span>
                           </td>
                           <td className="px-10 py-8 text-right">
                              <button onClick={() => handleDeleteNewsletter(sub.id)} className="p-3 bg-gray-100 text-gray-400 hover:text-red-600 rounded-xl transition-all">
                                <Trash2 className="w-5 h-5" />
                              </button>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
              </div>
            )}

            {/* CMS / Site Content */}
            {activeTab === 'cms' && (
              <div className="space-y-12">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="relative w-full md:w-96">
                    <Search className="w-5 h-5 absolute left-5 top-1/2 -translate-y-1/2 text-primary/30" />
                    <input 
                      type="text" 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Filtrer les contenus..." 
                      className="w-full bg-white border border-border px-14 py-4 rounded-2xl text-sm font-bold focus:outline-none focus:border-primary transition-all shadow-inner" 
                    />
                  </div>
                    <div className="flex gap-2 bg-gray-100 p-1.5 rounded-2xl border border-border">
                      {['home', 'about', 'site', 'contact'].map((p) => (
                        <button 
                          key={p}
                          onClick={() => setSearchTerm(p === 'all' ? '' : p)}
                          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${searchTerm === p ? 'bg-primary text-white shadow-soft' : 'text-primary/40 hover:text-primary'}`}
                        >
                          {p === 'home' ? 'Accueil' : p === 'about' ? 'À Propos' : p === 'site' ? 'Général' : 'Contact'}
                        </button>
                      ))}

                    <button 
                      onClick={() => setSearchTerm('')}
                      className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${searchTerm === '' ? 'bg-primary text-white shadow-soft' : 'text-primary/40 hover:text-primary'}`}
                    >
                      Tous
                    </button>
                  </div>
                </div>

                  {Object.keys(groupedCMS).filter(group => group.includes(searchTerm.toLowerCase()) || groupedCMS[group].some((c: any) => c.key.includes(searchTerm.toLowerCase()))).map((group) => (
                    <div key={group} className="space-y-6">
                      <h3 className="text-2xl font-black text-primary uppercase tracking-tighter border-l-4 border-accent pl-6">
                        {group === 'home' ? 'Page d\'Accueil' : group === 'about' ? 'Page À Propos' : group === 'site' ? 'Paramètres Généraux' : group === 'contact' ? 'Informations de Contact' : group.toUpperCase()}
                      </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {groupedCMS[group].filter((c: any) => c.key.includes(searchTerm.toLowerCase()) || getCMSLabel(c.key).toLowerCase().includes(searchTerm.toLowerCase())).map((content: any) => (
                        <div key={content.id} className="bg-white p-10 rounded-[4rem] border border-border shadow-soft space-y-6">
                            <div className="flex items-center justify-between">
                               <div className="flex items-center space-x-3">
                                  <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center">
                                     {content.key.includes('logo') || content.key.includes('image_url') ? <Eye className="w-6 h-6 text-primary/20" /> : <FileText className="w-6 h-6 text-primary/20" />}
                                  </div>
                                  <div>
                                     <p className="text-[10px] font-black uppercase tracking-widest text-primary/30">{content.key}</p>
                                     <p className="text-sm font-black text-primary uppercase">{getCMSLabel(content.key)}</p>
                                  </div>
                               </div>
                               <div className="flex items-center space-x-2">
                                 {(content.key.includes('logo') || content.key.includes('image_url')) && (
                                   <label className="cursor-pointer p-3 bg-accent/5 text-accent hover:bg-accent hover:text-white rounded-xl transition-all">
                                      {processing === content.key ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                                      <input 
                                        type="file" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={(e) => handleUploadImage(e, content.key)} 
                                      />
                                   </label>
                                 )}
                                 <button 
                                   onClick={() => handleUpdateContent(content.key, content.content)}
                                   disabled={processing === content.key}
                                   className={`p-3 rounded-xl transition-all ${processing === content.key ? 'bg-gray-100 text-gray-400' : 'bg-accent/5 text-accent hover:bg-accent hover:text-white'}`}
                                 >
                                   {processing === content.key ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                                 </button>
                               </div>
                            </div>
                            {content.key.includes('logo') || content.key.includes('image_url') ? (
                              <div className="space-y-4">
                                <div className="w-full h-40 bg-gray-50 border border-border rounded-3xl overflow-hidden flex items-center justify-center">
                                  {content.content ? (
                                    <img src={content.content} alt="" className="h-full object-contain" />
                                  ) : (
                                    <Package className="w-10 h-10 text-primary/10" />
                                  )}
                                </div>
                                <input 
                                  type="text" 
                                  value={content.content}
                                  onChange={(e) => {
                                    const newContent = [...siteContent]
                                    const idx = newContent.findIndex(c => c.key === content.key)
                                    newContent[idx].content = e.target.value
                                    setSiteContent(newContent)
                                  }}
                                  placeholder="URL de l'image"
                                  className="w-full bg-gray-50 border border-border px-8 py-4 rounded-2xl text-xs font-medium focus:outline-none focus:border-primary transition-all shadow-inner"
                                />
                              </div>
                            ) : (
                              <textarea 
                                value={content.content}
                                onChange={(e) => {
                                  const newContent = [...siteContent]
                                  const idx = newContent.findIndex(c => c.key === content.key)
                                  newContent[idx].content = e.target.value
                                  setSiteContent(newContent)
                                }}
                                className="w-full bg-gray-50 border border-border p-8 rounded-3xl text-sm font-medium focus:outline-none focus:border-primary transition-all shadow-inner min-h-[150px]"
                              />
                            )}

                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Logs Audit */}
            {activeTab === 'logs' && (
              <div className="bg-white rounded-[4rem] border border-border shadow-soft overflow-hidden">
                 <div className="p-10 border-b border-border bg-gray-50/50 flex items-center justify-between">
                   <h3 className="text-2xl font-black text-primary tracking-tighter uppercase">Journal d'Audit Système</h3>
                   <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center">
                      <Terminal className="w-5 h-5 text-primary/20" />
                   </div>
                 </div>
                 <div className="overflow-x-auto">
                   <table className="w-full text-left">
                     <thead>
                       <tr className="bg-gray-50 text-[10px] font-black uppercase tracking-widest text-primary/40 border-b border-border">
                         <th className="px-10 py-8">Action</th>
                         <th className="px-10 py-8">Auteur</th>
                         <th className="px-10 py-8">Détails</th>
                         <th className="px-10 py-8 text-right">Horodatage</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y divide-border">
                       {logs.map((log) => (
                         <tr key={log.id} className="hover:bg-primary/5 transition-colors font-mono">
                           <td className="px-10 py-6">
                             <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                               log.action.includes('delete') || log.action.includes('ban') ? 'bg-red-50 text-red-600' : 'bg-primary/5 text-primary'
                             }`}>
                               {log.action}
                             </span>
                           </td>
                           <td className="px-10 py-6 text-[11px] font-bold text-primary/60">{log.profiles?.full_name || 'Système'}</td>
                           <td className="px-10 py-6 text-[10px] text-foreground/40 max-w-xs truncate">{JSON.stringify(log.details)}</td>
                           <td className="px-10 py-6 text-right text-[10px] font-bold text-primary/30 uppercase">{new Date(log.created_at).toLocaleString()}</td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 </div>
              </div>
            )}
        </motion.div>
      </AnimatePresence>

        {/* Modals for Categories & Blog */}
        <AnimatePresence>
          {showCatModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-primary/40 backdrop-blur-sm">
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 className="bg-white w-full max-w-lg rounded-[4rem] shadow-deep p-12 space-y-8"
               >
                 <h3 className="text-3xl font-black text-primary uppercase tracking-tighter">{editingCat ? 'Modifier' : 'Nouvelle'} Catégorie</h3>
                 <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Nom de la catégorie</label>
                      <input 
                        type="text" 
                        value={catForm.name}
                        onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                        className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Type</label>
                      <select 
                        value={catForm.type}
                        onChange={(e) => setCatForm({ ...catForm, type: e.target.value })}
                        className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner appearance-none"
                      >
                        <option value="material">♻️ Matière Première</option>
                        <option value="product">📦 Produit Fini</option>
                        <option value="service">🛠️ Service / Expertise</option>
                      </select>
                    </div>
                 </div>
                 <div className="flex gap-4">
                    <button onClick={handleSaveCategory} className="flex-grow py-5 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all">Sauvegarder</button>
                    <button onClick={() => setShowCatModal(false)} className="px-10 py-5 bg-gray-100 text-primary/40 rounded-[2rem] font-black uppercase tracking-widest hover:bg-gray-200 transition-all">Annuler</button>
                 </div>
               </motion.div>
            </div>
          )}

          {showBlogModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-primary/40 backdrop-blur-sm">
               <motion.div 
                 initial={{ scale: 0.9, opacity: 0 }}
                 animate={{ scale: 1, opacity: 1 }}
                 className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[4rem] shadow-deep p-12 space-y-10 no-scrollbar"
               >
                 <h3 className="text-4xl font-black text-primary uppercase tracking-tighter">Studio de Rédaction</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Titre de l'article</label>
                          <input 
                            type="text" 
                            value={blogForm.title}
                            onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                            className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Catégorie</label>
                          <input 
                            type="text" 
                            value={blogForm.category}
                            onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                            className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Image URL</label>
                          <input 
                            type="text" 
                            value={blogForm.image_url}
                            onChange={(e) => setBlogForm({ ...blogForm, image_url: e.target.value })}
                            className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Extrait (SEO)</label>
                          <textarea 
                            value={blogForm.excerpt}
                            onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                            className="w-full bg-gray-50 border border-border px-8 py-5 rounded-3xl text-sm font-medium focus:outline-none focus:border-primary shadow-inner min-h-[100px]" 
                          />
                        </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Contenu de l'article (Markdown supporté)</label>
                      <textarea 
                        value={blogForm.content}
                        onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                        className="w-full bg-gray-50 border border-border px-8 py-5 rounded-[2.5rem] text-sm font-medium focus:outline-none focus:border-primary shadow-inner h-[calc(100%-40px)] min-h-[400px]" 
                      />
                    </div>
                 </div>
                 <div className="flex gap-4 pt-6">
                    <button onClick={handleSaveBlog} className="flex-grow py-6 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all">Publier l'article</button>
                    <button onClick={() => setShowBlogModal(false)} className="px-12 py-6 bg-gray-100 text-primary/40 rounded-[2rem] font-black uppercase tracking-widest hover:bg-gray-200 transition-all">Fermer</button>
                 </div>
               </motion.div>
            </div>
          )}
          </AnimatePresence>
          
          <AnimatePresence>
            {showUserModal && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-primary/40 backdrop-blur-sm">
                 <motion.div 
                   initial={{ scale: 0.9, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   className="bg-white w-full max-w-lg rounded-[4rem] shadow-deep p-12 space-y-8"
                 >
                     <h3 className="text-3xl font-black text-primary uppercase tracking-tighter text-center">Nouveau Membre</h3>
                     <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Nom Complet</label>
                            <input 
                              type="text" 
                              value={userForm.full_name}
                              onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                              className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Entreprise (Optionnel)</label>
                            <input 
                              type="text" 
                              value={userForm.company_name}
                              onChange={(e) => setUserForm({ ...userForm, company_name: e.target.value })}
                              className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                            />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">E-mail</label>
                          <input 
                            type="email" 
                            value={userForm.email}
                            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                            className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Mot de passe</label>
                          <input 
                            type="password" 
                            value={userForm.password}
                            onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                            className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Rôle Plateforme</label>
                              <select 
                                value={userForm.role}
                                onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                                className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner appearance-none"
                              >
                                  <option value="buyer">🛍️ Acheteur / Client</option>
                                  <option value="seller">💰 Vendeur / Producteur</option>
                                  <option value="collector">🚛 Collecteur / Ramasseur</option>
                                  <option value="recycler">♻️ Recycleur / Usine</option>
                                  <option value="service_provider">🛠️ Prestataire / Logistique</option>
                                  <option value="admin">🛡️ Administrateur</option>
                              </select>
                            </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black uppercase tracking-widest text-primary/40 px-4">Ville / Région</label>
                            <input 
                              type="text" 
                              value={userForm.city}
                              onChange={(e) => setUserForm({ ...userForm, city: e.target.value })}
                              className="w-full bg-gray-50 border border-border px-8 py-4 rounded-3xl text-sm font-bold focus:outline-none focus:border-primary shadow-inner" 
                            />
                          </div>
                        </div>
                     </div>
                   <div className="flex gap-4">
                      <button 
                        onClick={handleSaveUser} 
                        disabled={processing === 'save-user'}
                        className="flex-grow py-5 bg-primary text-white rounded-[2rem] font-black uppercase tracking-widest shadow-deep hover:bg-accent transition-all flex items-center justify-center gap-3"
                      >
                        {processing === 'save-user' && <Loader2 className="w-5 h-5 animate-spin" />}
                        Créer le compte
                      </button>
                      <button onClick={() => setShowUserModal(false)} className="px-10 py-5 bg-gray-100 text-primary/40 rounded-[2rem] font-black uppercase tracking-widest hover:bg-gray-200 transition-all">Annuler</button>
                   </div>
                 </motion.div>
              </div>
            )}
          </AnimatePresence>
        </div>

    )
  }

