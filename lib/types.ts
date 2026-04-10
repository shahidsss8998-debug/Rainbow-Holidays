export type VehicleType = 'car' | 'bus' | 'tempo_traveller' | 'suv' | 'van';

export interface Vehicle {
  id: string;
  name: string;
  type: VehicleType;
  image_url: string;
  price_per_day: number;
  seating_capacity: number;
  description: string;
  available: boolean;
  features: string[];
  ac: boolean;
  fuel_type: string;
  created_at: string;
  updated_at: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
}

export type PackageCategory = 'leisure' | 'adventure' | 'honeymoon' | 'family' | 'pilgrimage';

export interface Package {
  id: string;
  name: string;
  days: number;
  destinations: string[];
  price: number;
  description: string;
  image_url: string;
  itinerary: ItineraryDay[];
  highlights: string[];
  available: boolean;
  category: PackageCategory;
  created_at: string;
  updated_at: string;
}

export type BookingType = 'vehicle' | 'package';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Booking {
  id: string;
  user_id: string | null;
  booking_type: BookingType;
  vehicle_id: string | null;
  package_id: string | null;
  from_location: string;
  to_location: string;
  travel_date: string;
  return_date: string | null;
  num_passengers: number;
  total_price: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  notes: string;
  created_at: string;
  updated_at: string;
  vehicles?: Vehicle;
  packages?: Package;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface Review {
  id: string;
  user_id: string | null;
  vehicle_id: string | null;
  package_id: string | null;
  rating: number;
  comment: string;
  reviewer_name: string;
  approved: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  role: 'user' | 'admin';
  avatar_url: string;
  created_at: string;
  updated_at: string;
}
