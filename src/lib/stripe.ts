// Placeholder for Stripe Integration
// In a real application, you would initialize Stripe here
// import Stripe from 'stripe'

export const stripeConfig = {
  publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
}

export const getStripe = () => {
  // Return Stripe instance
  return null
}

// Example checkout session creation
export const createCheckoutSession = async (params: any) => {
  console.log('Creating Stripe session...', params)
  return { id: 'session_placeholder_id', url: '#' }
}

// Subscription plans for Sellers/Premium
export const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Gratuit',
    price: 0,
    features: ['5 annonces / mois', 'Support standard', 'Badge basique']
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 15000, // FCFA / month
    features: ['Annonces illimitées', 'Support prioritaire', 'Badge Vérifié Gold', 'Mise en avant (Top Listing)']
  },
  {
    id: 'enterprise',
    name: 'Entreprise',
    price: 50000, // FCFA / month
    features: ['Tout Premium', 'Accès API', 'Dashboard Multi-utilisateur', 'Audit Impact Trimestriel']
  }
]
