/**
 * src/types.ts
 * Shared TypeScript type definitions for the LocalLink platform.
 */

export enum UserRole {
  CUSTOMER = 'customer',
  PROVIDER = 'provider',
  ADMIN = 'admin',
  SUPER_ADMIN = 'superadmin'
}

export enum ProviderStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  SUSPENDED = 'Suspended'
}

export enum AppointmentStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  REJECTED = 'Rejected',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Plain-text demo-hash for this environment
  role: UserRole;
  createdDate: string;
}

export interface ServiceProvider {
  id: string;
  ownerUserId: string;
  serviceName: string;
  categoryId: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  workingHours: string; // e.g., "09:00 - 17:00"
  imageUrl: string;
  status: ProviderStatus;
  rating?: number; // Average computed rating
}

export interface Category {
  id: string;
  name: string;
}

export interface Appointment {
  id: string;
  userId: string;
  providerId: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string; // e.g., "10:00 - 11:00"
  status: AppointmentStatus;
  notes?: string;
  // Included nested fields for frontend convenience
  customerName?: string;
  customerEmail?: string;
  providerName?: string;
  providerCity?: string;
  categoryName?: string;
}

export interface Review {
  id: string;
  userId: string;
  providerId: string;
  rating: number; // 1-5
  comment: string;
  createdDate: string;
  customerName?: string;
}

export interface PlatformStats {
  totalUsers: number;
  totalProviders: number;
  totalAppointments: number;
  popularCategories: { name: string; count: number }[];
  appointmentsByStatus: { status: string; count: number }[];
}

export interface ProviderStats {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  operatorEmail: string;
  createdDate: string;
}

export interface PlatformSettings {
  id: string;
  platformName: string;
  maintenanceMode: boolean;
  allowPublicRegistration: boolean;
  supportEmail: string;
  bannerMessage: string;
}
