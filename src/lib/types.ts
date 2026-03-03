export type ProfileRole = 'buyer' | 'seller' | 'service_provider' | 'recycler' | 'collector' | 'admin'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  company_name: string | null
  company_logo: string | null
  city: string | null
  description: string | null
  bio?: string | null
  phone: string | null
  role: ProfileRole
  is_verified: boolean
  verification_status?: 'unverified' | 'pending' | 'verified' | 'rejected'
  rating: number
  total_reviews: number
  created_at: string
  updated_at?: string
  logo_url?: string | null
}

export type CategoryType = 'recyclable' | 'reconditioned' | 'service' | 'material' | 'product'

export interface Category {
  id: string
  name: string
  slug: string
  type: CategoryType
  icon: string | null
}

export type ListingStatus = 'available' | 'negotiating' | 'sold' | 'collected'
export type ListingFrequency = 'onetime' | 'regular'
export type ListingCondition = 'new' | 'used_good' | 'used_fair' | 'to_repair'
export type ListingAvailability = 'immediate' | 'preorder' | 'on_request'

export interface Listing {
  id: string
  seller_id: string
  category_id: string
  sub_category_id?: string
  title: string
  description: string
  quantity: number
  unit: string
  price: number | null
  is_negotiable: boolean
  city: string
  images: string[]
  frequency: ListingFrequency
  condition?: ListingCondition
  availability?: ListingAvailability
  status: ListingStatus
  impact_co2_kg: number
  created_at: string
  updated_at: string
  profiles?: Profile
  categories?: Category
}

export type TransactionStatus = 'pending' | 'accepted' | 'rejected' | 'finalized'

export interface Transaction {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  status: TransactionStatus
  price: number | null
  quantity: number | null
  notes: string | null
  created_at: string
  updated_at: string
  listings?: Listing
  profiles?: Profile 
}

export interface ImpactStats {
  id: string
  user_id: string
  total_tonnes_recycled: number
  total_economic_volume: number
  total_co2_avoided_kg: number
  last_updated: string
}

export interface Wallet {
  id: string
  user_id: string
  balance: number
  currency: string
  created_at: string
  updated_at: string
}

export interface WalletTransaction {
  id: string
  wallet_id: string
  amount: number
  type: 'deposit' | 'withdrawal' | 'payment' | 'refund'
  status: 'pending' | 'completed' | 'failed'
  reference: string
  description: string | null
  created_at: string
}

export interface Conversation {
  id: string
  listing_id: string | null
  buyer_id: string
  seller_id: string
  last_message: string | null
  updated_at: string
  created_at: string
  listings?: Listing
  buyer?: Profile
  seller?: Profile
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  created_at: string
}
