export type UserRole = 'buyer' | 'seller' | 'admin';
export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected' | 'suspended';
export type ProductStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'expired' | 'removed';
export type TransactionStatus = 'pending' | 'held' | 'released' | 'refunded' | 'disputed';
export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  verification_status: VerificationStatus;
  bio?: string;
  response_rate: number;
  is_verified_seller: boolean;
  verified_badge: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  category_id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  status: ProductStatus;
  views: number;
  likes: number;
  is_featured: boolean;
  rejection_reason?: string;
  seller?: Profile;
  category?: Category;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon?: string;
  is_active: boolean;
}

export interface Transaction {
  id: string;
  buyer_id: string;
  seller_id: string;
  product_id: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  flutterwave_tx_ref: string;
  buyer_confirmed: boolean;
  auto_release_at?: string;
  product?: Product;
  buyer?: Profile;
  seller?: Profile;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  product_id?: string;
  buyer_id: string;
  seller_id: string;
  last_message?: string;
  last_message_at?: string;
  product?: Product;
  buyer?: Profile;
  seller?: Profile;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  message?: string;
  image_url?: string;
  is_read: boolean;
  sender?: Profile;
  created_at: string;
}

export interface Review {
  id: string;
  reviewer_id: string;
  seller_id: string;
  product_id?: string;
  rating: number;
  comment?: string;
  reviewer?: Profile;
  created_at: string;
}

export interface SellerVerification {
  id: string;
  user_id: string;
  government_id_url: string;
  selfie_url: string;
  student_id_url?: string;
  business_reg_url?: string;
  status: VerificationStatus;
  rejection_reason?: string;
  user?: Profile;
  created_at: string;
}

export interface ListingFee {
  id: string;
  fee_amount: number;
  currency: string;
  credits: number;
  is_active: boolean;
}

export interface SellerCredit {
  id: string;
  user_id: string;
  credits_available: number;
  credits_used: number;
}

export interface Wallet {
  id: string;
  user_id: string;
  pending_balance: number;
  available_balance: number;
  total_earned: number;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_product_id?: string;
  reported_user_id?: string;
  reason: string;
  description?: string;
  status: ReportStatus;
  reporter?: Profile;
  reported_product?: Product;
  created_at: string;
}

export const AFRICAN_CURRENCIES: Record<string, { code: string; symbol: string; name: string }> = {
  NGN: { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
  GHS: { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi' },
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  ZAR: { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  XOF: { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc' },
  XAF: { code: 'XAF', symbol: 'FCFA', name: 'Central African CFA Franc' },
  EGP: { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound' },
  DZD: { code: 'DZD', symbol: 'د.ج', name: 'Algerian Dinar' },
  MAD: { code: 'MAD', symbol: 'د.م.', name: 'Moroccan Dirham' },
  TND: { code: 'TND', symbol: 'د.ت', name: 'Tunisian Dinar' },
  ETB: { code: 'ETB', symbol: 'Br', name: 'Ethiopian Birr' },
  UGX: { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling' },
  TZS: { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling' },
  RWF: { code: 'RWF', symbol: 'FRw', name: 'Rwandan Franc' },
  BIF: { code: 'BIF', symbol: 'FBu', name: 'Burundian Franc' },
  SDG: { code: 'SDG', symbol: 'ج.س.', name: 'Sudanese Pound' },
  LYD: { code: 'LYD', symbol: 'ل.د', name: 'Libyan Dinar' },
  SOS: { code: 'SOS', symbol: 'Sh.So.', name: 'Somali Shilling' },
  DJF: { code: 'DJF', symbol: 'Fdj', name: 'Djiboutian Franc' },
  ZMW: { code: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha' },
  MWK: { code: 'MWK', symbol: 'MK', name: 'Malawian Kwacha' },
  BWP: { code: 'BWP', symbol: 'P', name: 'Botswana Pula' },
  NAD: { code: 'NAD', symbol: 'N$', name: 'Namibian Dollar' },
  MZN: { code: 'MZN', symbol: 'MT', name: 'Mozambican Metical' },
  AOA: { code: 'AOA', symbol: 'Kz', name: 'Angolan Kwanza' },
  CDF: { code: 'CDF', symbol: 'FC', name: 'Congolese Franc' },
  GMD: { code: 'GMD', symbol: 'D', name: 'Gambian Dalasi' },
  SLL: { code: 'SLL', symbol: 'Le', name: 'Sierra Leonean Leone' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar' },
};