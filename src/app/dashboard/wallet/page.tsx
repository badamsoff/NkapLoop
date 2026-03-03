'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Wallet, WalletTransaction } from '@/lib/types'
import { motion } from 'framer-motion'
import { 
  Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, 
  History, CreditCard, Smartphone, ShieldCheck,
  Plus, Loader2, AlertCircle, CheckCircle2
} from 'lucide-react'

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [showDeposit, setShowDeposit] = useState(false)
  const [depositAmount, setDepositAmount] = useState('')
  const [depositMethod, setDepositMethod] = useState<'orange' | 'mtn'>('orange')
  const [processing, setProcessing] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    fetchWalletData()
  }, [])

  async function fetchWalletData() {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const [walletRes, transRes] = await Promise.all([
        supabase.from('wallets').select('*').eq('user_id', user.id).single(),
        supabase.from('wallet_transactions').select('*').order('created_at', { ascending: false })
      ])

      if (walletRes.data) setWallet(walletRes.data)
      if (transRes.data) setTransactions(transRes.data)
    }
    setLoading(false)
  }

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcessing(true)
    
    // Simuler le délai de paiement mobile
    await new Promise(resolve => setTimeout(resolve, 2000))

    const amount = parseFloat(depositAmount)
    if (isNaN(amount) || amount <= 0) {
      alert('Montant invalide')
      setProcessing(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user || !wallet) return

    // 1. Mettre à jour le solde du portefeuille
    const { error: walletError } = await supabase
      .from('wallets')
      .update({ 
        balance: wallet.balance + amount,
        updated_at: new Date().toISOString()
      })
      .eq('id', wallet.id)

    if (walletError) {
      alert('Erreur lors du dépôt')
      setProcessing(false)
      return
    }

    // 2. Enregistrer la transaction
    await supabase.from('wallet_transactions').insert({
      wallet_id: wallet.id,
      amount: amount,
      type: 'deposit',
      status: 'completed',
      reference: `DEP-${Math.random().toString(36).substring(7).toUpperCase()}`,
      description: `Dépôt via ${depositMethod.toUpperCase()} Money`
    })

    // 3. Notifier l'utilisateur
    await supabase.from('notifications').insert({
      user_id: user.id,
      title: 'Dépôt réussi',
      message: `Votre dépôt de ${amount.toLocaleString()} FCFA a été crédité sur votre compte.`,
      type: 'success'
    })

    setShowDeposit(false)
    setDepositAmount('')
    setProcessing(false)
    fetchWalletData()
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h1 className="text-4xl font-black text-primary uppercase tracking-tighter">Mon Portefeuille</h1>
          <p className="text-sm font-bold text-foreground/40 uppercase tracking-widest">Gérez vos fonds et vos transactions</p>
        </div>
        <button 
          onClick={() => setShowDeposit(true)}
          className="bg-primary text-secondary px-8 py-4 rounded-2xl font-black flex items-center space-x-3 hover:bg-accent transition-all uppercase tracking-widest text-xs"
        >
          <Plus className="w-5 h-5" />
          <span>Recharger mon compte</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balance Card */}
        <div className="bg-primary text-secondary p-12 rounded-[3.5rem] relative overflow-hidden shadow-deep lg:col-span-1">
          <div className="absolute top-0 right-0 p-12 opacity-10">
            <WalletIcon className="w-40 h-40" />
          </div>
          <div className="relative z-10 space-y-8">
            <p className="text-sm font-black uppercase tracking-widest text-secondary/50">Solde Actuel</p>
            <div className="space-y-2">
              <h2 className="text-5xl font-black tracking-tighter">
                {wallet?.balance?.toLocaleString() || '0'}
                <span className="text-xl ml-4 opacity-50">FCFA</span>
              </h2>
            </div>
            <div className="flex items-center space-x-3 bg-white/10 w-fit px-4 py-2 rounded-full border border-white/10">
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span className="text-[10px] font-black uppercase tracking-widest">Compte Sécurisé</span>
            </div>
          </div>
        </div>

        {/* Quick Actions / Info */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[3rem] border border-border shadow-soft flex items-center space-x-6">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-[2rem] flex items-center justify-center">
              <ArrowDownLeft className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-primary">0</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Entrées ce mois</p>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[3rem] border border-border shadow-soft flex items-center space-x-6">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-[2rem] flex items-center justify-center">
              <ArrowUpRight className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-black text-primary">0</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Sorties ce mois</p>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-[3.5rem] border border-border shadow-soft overflow-hidden">
        <div className="p-10 border-b border-border flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary/5 text-primary rounded-2xl flex items-center justify-center">
              <History className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Historique des Transactions</h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-foreground/40">Date</th>
                <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-foreground/40">Référence</th>
                <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-foreground/40">Description</th>
                <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-foreground/40">Montant</th>
                <th className="px-10 py-6 text-left text-[10px] font-black uppercase tracking-widest text-foreground/40">Statut</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-border/50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="px-10 py-6 text-sm font-bold text-foreground/60">{new Date(tx.created_at).toLocaleDateString()}</td>
                  <td className="px-10 py-6 text-sm font-black text-primary">{tx.reference}</td>
                  <td className="px-10 py-6 text-sm font-medium text-foreground/70">{tx.description}</td>
                  <td className={`px-10 py-6 text-lg font-black ${tx.type === 'deposit' || tx.type === 'refund' ? 'text-emerald-600' : 'text-red-600'}`}>
                    {tx.type === 'deposit' || tx.type === 'refund' ? '+' : '-'}{tx.amount.toLocaleString()} FCFA
                  </td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      tx.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 
                      tx.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                      'bg-red-100 text-red-700'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center">
                    <div className="flex flex-col items-center justify-center space-y-4">
                      <div className="w-16 h-16 bg-primary/5 rounded-[2rem] flex items-center justify-center">
                        <AlertCircle className="w-8 h-8 text-primary/10" />
                      </div>
                      <p className="text-sm font-bold text-primary/40 uppercase tracking-widest">Aucune transaction trouvée</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDeposit && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[4rem] shadow-deep w-full max-w-xl overflow-hidden"
          >
            <div className="p-10 border-b border-border bg-gray-50 flex items-center justify-between">
              <h3 className="text-2xl font-black text-primary uppercase tracking-tighter">Recharger mon compte</h3>
              <button onClick={() => setShowDeposit(false)} className="w-10 h-10 bg-white border border-border rounded-xl flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-all">
                <Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleDeposit} className="p-10 space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 px-4">Méthode de Paiement</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    type="button"
                    onClick={() => setDepositMethod('orange')}
                    className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${depositMethod === 'orange' ? 'border-orange-500 bg-orange-50' : 'border-border hover:border-orange-200'}`}
                  >
                    <div className="space-y-1 text-left">
                      <p className="text-sm font-black text-primary uppercase">Orange Money</p>
                      <p className="text-[9px] font-bold text-foreground/40">Cameroun</p>
                    </div>
                    {depositMethod === 'orange' && <CheckCircle2 className="w-6 h-6 text-orange-500" />}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setDepositMethod('mtn')}
                    className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${depositMethod === 'mtn' ? 'border-yellow-500 bg-yellow-50' : 'border-border hover:border-yellow-200'}`}
                  >
                    <div className="space-y-1 text-left">
                      <p className="text-sm font-black text-primary uppercase">MTN MoMo</p>
                      <p className="text-[9px] font-bold text-foreground/40">Cameroun</p>
                    </div>
                    {depositMethod === 'mtn' && <CheckCircle2 className="w-6 h-6 text-yellow-500" />}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-foreground/40 px-4">Montant à déposer (FCFA)</label>
                <div className="relative">
                  <WalletIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-primary/30" />
                  <input 
                    type="number" 
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="Ex: 5000"
                    className="w-full bg-gray-50 border-2 border-border focus:border-primary focus:bg-white rounded-[2rem] py-6 pl-16 pr-8 text-xl font-black outline-none transition-all"
                    required
                  />
                </div>
              </div>

              <div className="bg-amber-50 border-2 border-dashed border-amber-200 p-6 rounded-[2rem] flex items-start space-x-4">
                <Smartphone className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
                <p className="text-xs font-medium text-amber-700 leading-relaxed">
                  Une demande de confirmation sera envoyée sur votre téléphone. Veuillez valider la transaction pour créditer votre compte.
                </p>
              </div>

              <button 
                disabled={processing}
                className="w-full bg-primary text-secondary py-6 rounded-[2rem] text-xl font-black shadow-deep hover:bg-accent hover:text-white transition-all active:scale-95 flex items-center justify-center space-x-3 disabled:opacity-50 disabled:active:scale-100"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span className="uppercase tracking-widest">Traitement en cours...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-6 h-6" />
                    <span className="uppercase tracking-widest">Confirmer le dépôt</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
