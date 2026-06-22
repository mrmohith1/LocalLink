/**
 * src/dbService.ts
 * A Firestore-persisted database service for LocalLink.
 * Hand-crafted with automatic collections seeding, typed schemas, and error handling.
 */

import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db } from './firebase.js';

import { 
  User, 
  UserRole, 
  ServiceProvider, 
  ProviderStatus, 
  Category, 
  Appointment, 
  AppointmentStatus, 
  Review,
  PlatformStats,
  ProviderStats,
  ActivityLog,
  PlatformSettings
} from './types.js';
import crypto from 'crypto';

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_salt_ll_').digest('hex');
}

// --- FIRESTORE MANDATED ERROR HANDLING ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('[Firestore Error]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Seed Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-hospitals', name: 'Hospitals' },
  { id: 'cat-clinics', name: 'Clinics' },
  { id: 'cat-pharmacies', name: 'Pharmacies' },
  { id: 'cat-electricians', name: 'Electricians' },
  { id: 'cat-plumbers', name: 'Plumbers' },
  { id: 'cat-mechanics', name: 'Mechanics' },
  { id: 'cat-salons', name: 'Salons' },
  { id: 'cat-tutors', name: 'Tutors' },
  { id: 'cat-homeserv', name: 'Home Services' },
  { id: 'cat-other', name: 'Other Services' }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Super Admin',
    email: 'admin@locallink.com',
    passwordHash: 'admin123',
    role: UserRole.ADMIN,
    createdDate: '2026-01-01T08:00:00Z'
  },
  {
    id: 'usr-hospital',
    name: 'Dr. Sarah Jenkins',
    email: 'hospital@locallink.com',
    passwordHash: 'provider123',
    role: UserRole.PROVIDER,
    createdDate: '2026-02-15T10:30:00Z'
  },
  {
    id: 'usr-plumber',
    name: 'Mario Rossi',
    email: 'plumber@locallink.com',
    passwordHash: 'provider123',
    role: UserRole.PROVIDER,
    createdDate: '2026-03-10T14:20:00Z'
  },
  {
    id: 'usr-salon',
    name: 'Elena Rostova',
    email: 'salon@locallink.com',
    passwordHash: 'provider123',
    role: UserRole.PROVIDER,
    createdDate: '2026-04-05T09:15:00Z'
  },
  {
    id: 'usr-electrician',
    name: 'Thomas Edison',
    email: 'electrician@locallink.com',
    passwordHash: 'provider123',
    role: UserRole.PROVIDER,
    createdDate: '2026-05-12T11:00:00Z'
  },
  {
    id: 'usr-customer',
    name: 'John Doe',
    email: 'customer@locallink.com',
    passwordHash: 'customer123',
    role: UserRole.CUSTOMER,
    createdDate: '2026-05-01T09:00:00Z'
  }
];

const DEFAULT_PROVIDERS: ServiceProvider[] = [
  {
    id: 'prov-hospital',
    ownerUserId: 'usr-hospital',
    serviceName: 'Metro Health Hospital & ICU',
    categoryId: 'cat-hospitals',
    description: 'A fully-equipped multi-specialty hospital with 24/7 ICU admission and emergency care. Book doctor consultations, outpatient visits, and health checkups.',
    address: '456 Medical Ring Road',
    city: 'Metro City',
    phone: '555-0120',
    email: 'contact@metrohealth.com',
    workingHours: '08:00 - 20:00',
    imageUrl: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=600&auto=format&fit=crop&q=60',
    status: ProviderStatus.APPROVED
  },
  {
    id: 'prov-plumber',
    ownerUserId: 'usr-plumber',
    serviceName: 'Super Mario plumbing & Leak Repair',
    categoryId: 'cat-plumbers',
    description: 'Licensed professional plumbers with over 15 years of experience. We fix kitchen leaks, bathroom clogs, water heaters, and pipe line repairs with rapid response.',
    address: '77 Pipe Lane, Suburbs',
    city: 'Waterbury',
    phone: '555-5325',
    email: 'mario@superplumbing.com',
    workingHours: '09:00 - 18:00',
    imageUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&auto=format&fit=crop&q=60',
    status: ProviderStatus.APPROVED
  },
  {
    id: 'prov-salon',
    ownerUserId: 'usr-salon',
    serviceName: 'Luxe Cut & Style Salon Spa',
    categoryId: 'cat-salons',
    description: 'Pamper yourself at Luxe Salon. Offering master haircuts, vibrant hair coloring, restorative facials, nail art, and complete wellness spa treatments with top organic products.',
    address: '92 Velvet Boulevard',
    city: 'Metro City',
    phone: '555-9080',
    email: 'luxe@stylecuts.com',
    workingHours: '10:00 - 21:00',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&auto=format&fit=crop&q=60',
    status: ProviderStatus.APPROVED
  },
  {
    id: 'prov-electrician',
    ownerUserId: 'usr-electrician',
    serviceName: 'Edison Fast-Charge Electrical Services',
    categoryId: 'cat-electricians',
    description: 'Expert residential and commercial electrician. Outlets, panel upgrades, EV chargers, security lighting, and urgent short-circuit diagnostic and repair.',
    address: '12 Current Street',
    city: 'Volt City',
    phone: '555-0441',
    email: 'service@edisonelectric.com',
    workingHours: '08:00 - 17:00',
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&auto=format&fit=crop&q=60',
    status: ProviderStatus.PENDING
  }
];

const DEFAULT_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-001',
    userId: 'usr-customer',
    providerId: 'prov-hospital',
    appointmentDate: '2026-06-18',
    timeSlot: '10:00 - 11:00',
    status: AppointmentStatus.CONFIRMED,
    notes: 'Standard cardiology follow-up consultation.'
  },
  {
    id: 'apt-002',
    userId: 'usr-customer',
    providerId: 'prov-plumber',
    appointmentDate: '2026-06-20',
    timeSlot: '14:00 - 15:00',
    status: AppointmentStatus.PENDING,
    notes: 'Urgent kitchen sink leakage review.'
  },
  {
    id: 'apt-003',
    userId: 'usr-customer',
    providerId: 'prov-salon',
    appointmentDate: '2026-06-12',
    timeSlot: '16:00 - 17:00',
    status: AppointmentStatus.COMPLETED,
    notes: 'Hair trim and styling.'
  }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-001',
    userId: 'usr-customer',
    providerId: 'prov-hospital',
    rating: 5,
    comment: 'Exceptional hygiene and professional doctors. Highly recommended.',
    createdDate: '2026-06-01T12:00:00Z'
  },
  {
    id: 'rev-002',
    userId: 'usr-customer',
    providerId: 'prov-salon',
    rating: 4,
    comment: 'Great service, relaxing ambient music, although slightly pricey.',
    createdDate: '2026-06-10T16:45:00Z'
  }
];

// --- AUTO SEEDING ROUTINE ---
export async function initializeFirebaseDatabase(): Promise<void> {
  const pathForCheck = 'categories';
  try {
    const catsSnap = await getDocs(collection(db, pathForCheck));
    if (catsSnap.empty) {
      console.log('[Firebase] Target database empty. Seeding LocalLink system platform...');
      
      // 1. Categories
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), cat);
      }
      
      // 2. Users
      for (const usr of DEFAULT_USERS) {
        await setDoc(doc(db, 'users', usr.id), usr);
      }
      
      // 3. Service Providers
      for (const prov of DEFAULT_PROVIDERS) {
        await setDoc(doc(db, 'serviceProviders', prov.id), prov);
      }
      
      // 4. Appointments
      for (const apt of DEFAULT_APPOINTMENTS) {
        await setDoc(doc(db, 'appointments', apt.id), apt);
      }
      
      // 5. Reviews
      for (const rev of DEFAULT_REVIEWS) {
        await setDoc(doc(db, 'reviews', rev.id), rev);
      }
      
      console.log('[Firebase] Bootstrapping master template lists completed.');
    } else {
      console.log('[Firebase] Already has records. Bypassing database seeding.');
    }

    // 6. Ensure SuperAdmin exists (Runs even if categories are already in place, ensuring account creation)
    const adminEmail = 'mohithservice@gmail.com';
    console.log('[Firebase] Synchronizing SuperAdmin account in database...');
    const adminId = 'usr-superadmin';
    const saDoc = await getDoc(doc(db, 'users', adminId));
    if (!saDoc.exists()) {
      console.log('[Firebase] SuperAdmin account not found in database. Initializing default SuperAdmin...');
      const saUser: User = {
        id: adminId,
        name: 'Mohith Kumar',
        email: adminEmail,
        passwordHash: hashPassword('KeerthanaMahi'),
        role: UserRole.SUPER_ADMIN,
        createdDate: new Date().toISOString()
      };
      await setDoc(doc(db, 'users', adminId), saUser);
      console.log('[Firebase] SuperAdmin account seeded successfully.');
    } else {
      console.log('[Firebase] SuperAdmin account already exists in database. Preserving user edits/passwords.');
    }
    
    // Seed initial activity log
    const logSnap = await getDoc(doc(db, 'activityLogs', 'init-log-0'));
    if (!logSnap.exists()) {
      await setDoc(doc(db, 'activityLogs', 'init-log-0'), {
        id: 'init-log-0',
        action: 'Database Seeding',
        details: 'Initial database bootstrap loaded and default SuperAdmin created.',
        operatorEmail: 'system@locallink.com',
        createdDate: new Date().toISOString()
      });
    }

    // 7. Ensure Platform Settings exist
    const settingsDoc = await getDoc(doc(db, 'settings', 'platform_settings'));
    if (!settingsDoc.exists()) {
      await setDoc(doc(db, 'settings', 'platform_settings'), {
        id: 'platform_settings',
        platformName: 'LocalLink',
        maintenanceMode: false,
        allowPublicRegistration: true,
        supportEmail: 'support@locallink.com',
        bannerMessage: 'Welcome to LocalLink service directory'
      });
      console.log('[Firebase] Default platform settings seeded.');
    }
  } catch (error) {
    console.error('[Firebase] Error initializing database seeding:', error);
  }
}

// --- SECURE AND HARDENED SERVICE METHODS ---

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const collectionPath = 'users';
  try {
    const trimmed = email.trim();
    
    // 1. Try lowercase matching
    let q = query(collection(db, collectionPath), where('email', '==', trimmed.toLowerCase()));
    let snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return snapshot.docs[0].data() as User;
    }
    
    // 2. Try exact raw case matching
    q = query(collection(db, collectionPath), where('email', '==', trimmed));
    snapshot = await getDocs(q);
    if (!snapshot.empty) {
      return snapshot.docs[0].data() as User;
    }

    // 3. Robust client-side lowercase filter fallback over all users
    const allUsersSnap = await getDocs(collection(db, collectionPath));
    for (const docSnap of allUsersSnap.docs) {
      const u = docSnap.data() as User;
      if (u.email && u.email.trim().toLowerCase() === trimmed.toLowerCase()) {
        return u;
      }
    }
    
    return undefined;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, collectionPath);
    return undefined;
  }
}

export async function getUserById(id: string): Promise<User | undefined> {
  const path = `users/${id}`;
  try {
    const snap = await getDoc(doc(db, 'users', id));
    if (!snap.exists()) return undefined;
    return snap.data() as User;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return undefined;
  }
}

export async function createUser(user: Omit<User, 'id' | 'createdDate'>, customId?: string): Promise<User> {
  const path = 'users';
  try {
    const id = customId || 'usr-' + Math.random().toString(36).substring(2, 9);
    const newUser: User = {
      ...user,
      email: user.email.toLowerCase(),
      id,
      passwordHash: hashPassword(user.passwordHash),
      createdDate: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', id), newUser);
    return newUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateUserProfile(id: string, name: string, email: string): Promise<User> {
  const path = `users/${id}`;
  try {
    const userRef = doc(db, 'users', id);
    const snap = await getDoc(userRef);
    if (!snap.exists()) throw new Error('User account not found');

    const emailQ = query(collection(db, 'users'), where('email', '==', email.toLowerCase()));
    const emailSnap = await getDocs(emailQ);
    const clashing = emailSnap.docs.find(d => d.id !== id);
    if (clashing) throw new Error('Email is already in use by another user');

    const updated = {
      ...snap.data(),
      name,
      email: email.toLowerCase()
    } as User;

    await setDoc(userRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function updateUserPasswordHash(id: string, passwordHash: string): Promise<void> {
  const path = `users/${id}`;
  try {
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { passwordHash });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function getCategories(): Promise<Category[]> {
  const path = 'categories';
  try {
    const snap = await getDocs(collection(db, 'categories'));
    return snap.docs.map(d => d.data() as Category);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function addCategory(name: string): Promise<Category> {
  const path = 'categories';
  try {
    const id = 'cat-' + name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    const newCat: Category = { id, name };
    await setDoc(doc(db, 'categories', id), newCat);
    return newCat;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getProviders(categoryId?: string, search?: string, city?: string): Promise<ServiceProvider[]> {
  const path = 'serviceProviders';
  try {
    const provSnap = await getDocs(collection(db, 'serviceProviders'));
    let providers = provSnap.docs.map(d => d.data() as ServiceProvider);

    if (categoryId && categoryId !== 'all') {
      providers = providers.filter(p => p.categoryId === categoryId);
    }
    if (city && city !== '') {
      providers = providers.filter(p => p.city.toLowerCase().includes(city.toLowerCase()));
    }
    if (search && search !== '') {
      const q = search.toLowerCase();
      providers = providers.filter(p => 
        p.serviceName.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      );
    }

    const reviewSnap = await getDocs(collection(db, 'reviews'));
    const reviews = reviewSnap.docs.map(d => d.data() as Review);

    return providers.map(p => {
      const providerReviews = reviews.filter(r => r.providerId === p.id);
      const rating = providerReviews.length > 0 
        ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
        : 5;
      return { ...p, rating: parseFloat(rating.toFixed(1)) };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function getProviderById(id: string): Promise<ServiceProvider | undefined> {
  const path = `serviceProviders/${id}`;
  try {
    const pSnap = await getDoc(doc(db, 'serviceProviders', id));
    if (!pSnap.exists()) return undefined;
    const p = pSnap.data() as ServiceProvider;

    const reviewSnap = await getDocs(query(collection(db, 'reviews'), where('providerId', '==', id)));
    const providerReviews = reviewSnap.docs.map(d => d.data() as Review);
    const rating = providerReviews.length > 0
      ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
      : 5;

    return { ...p, rating: parseFloat(rating.toFixed(1)) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return undefined;
  }
}

export async function getProviderByOwnerId(ownerUserId: string): Promise<ServiceProvider | undefined> {
  const path = 'serviceProviders';
  try {
    const q = query(collection(db, 'serviceProviders'), where('ownerUserId', '==', ownerUserId));
    const snaps = await getDocs(q);
    if (snaps.empty) return undefined;
    const p = snaps.docs[0].data() as ServiceProvider;

    const reviewSnap = await getDocs(query(collection(db, 'reviews'), where('providerId', '==', p.id)));
    const providerReviews = reviewSnap.docs.map(d => d.data() as Review);
    const rating = providerReviews.length > 0
      ? providerReviews.reduce((sum, r) => sum + r.rating, 0) / providerReviews.length
      : 5;

    return { ...p, rating: parseFloat(rating.toFixed(1)) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return undefined;
  }
}

export async function createServiceProvider(provider: Omit<ServiceProvider, 'id' | 'imageUrl'> & {imageUrl?: string}): Promise<ServiceProvider> {
  const path = 'serviceProviders';
  try {
    const id = 'prov-' + Math.random().toString(36).substring(2, 9);
    const newProv: ServiceProvider = {
      ...provider,
      id,
      imageUrl: provider.imageUrl || 'https://images.unsplash.com/photo-1521791136364-7286475269a9?w=600&auto=format&fit=crop&q=60',
      rating: 5
    };
    await setDoc(doc(db, 'serviceProviders', id), newProv);
    return newProv;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateServiceProvider(id: string, data: Partial<Omit<ServiceProvider, 'id' | 'ownerUserId'>>): Promise<ServiceProvider> {
  const path = `serviceProviders/${id}`;
  try {
    const provRef = doc(db, 'serviceProviders', id);
    const snap = await getDoc(provRef);
    if (!snap.exists()) throw new Error('Service Provider profile not found');

    const updated = {
      ...snap.data(),
      ...data
    } as ServiceProvider;

    await setDoc(provRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function approveOrRejectProvider(id: string, approved: boolean): Promise<ServiceProvider> {
  const path = `serviceProviders/${id}`;
  try {
    const provRef = doc(db, 'serviceProviders', id);
    const snap = await getDoc(provRef);
    if (!snap.exists()) throw new Error('Provider profile not found');
    
    const updated = {
      ...snap.data(),
      status: approved ? ProviderStatus.APPROVED : ProviderStatus.REJECTED
    } as ServiceProvider;

    await setDoc(provRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function toggleProviderSuspension(id: string): Promise<ServiceProvider> {
  const path = `serviceProviders/${id}`;
  try {
    const provRef = doc(db, 'serviceProviders', id);
    const snap = await getDoc(provRef);
    if (!snap.exists()) throw new Error('Provider profile not found');
    
    const current = snap.data() as ServiceProvider;
    const updated = {
      ...current,
      status: current.status === ProviderStatus.SUSPENDED ? ProviderStatus.APPROVED : ProviderStatus.SUSPENDED
    } as ServiceProvider;

    await setDoc(provRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function getAppointments(filters: { userId?: string; providerId?: string; status?: string }): Promise<Appointment[]> {
  const path = 'appointments';
  try {
    const appSnap = await getDocs(collection(db, 'appointments'));
    let list = appSnap.docs.map(d => d.data() as Appointment);

    if (filters.userId) {
      list = list.filter(a => a.userId === filters.userId);
    }
    if (filters.providerId) {
      list = list.filter(a => a.providerId === filters.providerId);
    }
    if (filters.status && filters.status !== 'all') {
      list = list.filter(a => a.status === filters.status);
    }

    const usersSnap = await getDocs(collection(db, 'users'));
    const users = usersSnap.docs.map(d => d.data() as User);

    const provsSnap = await getDocs(collection(db, 'serviceProviders'));
    const provs = provsSnap.docs.map(d => d.data() as ServiceProvider);

    const catsSnap = await getDocs(collection(db, 'categories'));
    const cats = catsSnap.docs.map(d => d.data() as Category);

    return list.map(a => {
      const customer = users.find(u => u.id === a.userId);
      const provider = provs.find(p => p.id === a.providerId);
      const category = provider ? cats.find(c => c.id === provider.categoryId) : undefined;
      return {
        ...a,
        customerName: customer?.name || 'Unknown Customer',
        customerEmail: customer?.email || 'N/A',
        providerName: provider?.serviceName || 'Unknown Business',
        providerCity: provider?.city || 'N/A',
        categoryName: category?.name || 'N/A'
      };
    }).sort((a,b) => b.appointmentDate.localeCompare(a.appointmentDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function createAppointment(userId: string, providerId: string, appointmentDate: string, timeSlot: string, notes?: string): Promise<Appointment> {
  const path = 'appointments';
  try {
    const id = 'apt-' + Math.random().toString(36).substring(2, 9);
    const newApt: Appointment = {
      id,
      userId,
      providerId,
      appointmentDate,
      timeSlot,
      status: AppointmentStatus.PENDING,
      notes: notes || ''
    };
    await setDoc(doc(db, 'appointments', id), newApt);
    return newApt;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
  const path = `appointments/${id}`;
  try {
    const aptRef = doc(db, 'appointments', id);
    const snap = await getDoc(aptRef);
    if (!snap.exists()) throw new Error('Appointment not found');
    
    const updated = {
      ...snap.data(),
      status
    } as Appointment;

    await setDoc(aptRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function getReviewsForProvider(providerId: string): Promise<Review[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, 'reviews'), where('providerId', '==', providerId));
    const snaps = await getDocs(q);
    const list = snaps.docs.map(d => d.data() as Review);

    const usersSnap = await getDocs(collection(db, 'users'));
    const users = usersSnap.docs.map(d => d.data() as User);

    return list.map(r => {
      const customer = users.find(u => u.id === r.userId);
      return {
        ...r,
        customerName: customer?.name || 'An anonymous customer'
      };
    }).sort((a,b) => b.createdDate.localeCompare(a.createdDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return [];
  }
}

export async function addReview(userId: string, providerId: string, rating: number, comment: string): Promise<Review> {
  const path = 'reviews';
  try {
    const id = 'rev-' + Math.random().toString(36).substring(2, 9);
    const newReview: Review = {
      id,
      userId,
      providerId,
      rating,
      comment,
      createdDate: new Date().toISOString()
    };
    await setDoc(doc(db, 'reviews', id), newReview);
    return newReview;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function getPlatformStats(): Promise<PlatformStats> {
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    const users = usersSnap.docs.map(d => d.data() as User);
    const totalUsers = users.filter(u => u.role !== UserRole.ADMIN).length;

    const provsSnap = await getDocs(collection(db, 'serviceProviders'));
    const provs = provsSnap.docs.map(d => d.data() as ServiceProvider);
    const totalProviders = provs.length;

    const appSnap = await getDocs(collection(db, 'appointments'));
    const apts = appSnap.docs.map(d => d.data() as Appointment);
    const totalAppointments = apts.length;

    const categoryCounts: { [key: string]: number } = {};
    provs.forEach(p => {
      categoryCounts[p.categoryId] = (categoryCounts[p.categoryId] || 0) + 1;
    });

    const catsSnap = await getDocs(collection(db, 'categories'));
    const categories = catsSnap.docs.map(d => d.data() as Category);

    const popularCategories = categories.map(c => ({
      name: c.name,
      count: categoryCounts[c.id] || 0
    })).sort((a,b) => b.count - a.count).slice(0, 5);

    const statusBreakdown = Object.values(AppointmentStatus).map(s => {
      const count = apts.filter(a => a.status === s).length;
      return { status: s, count };
    });

    return {
      totalUsers,
      totalProviders,
      totalAppointments,
      popularCategories,
      appointmentsByStatus: statusBreakdown
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, null);
    throw error;
  }
}

export async function getProviderStats(providerId: string): Promise<ProviderStats> {
  try {
    const appSnap = await getDocs(collection(db, 'appointments'));
    const pApts = appSnap.docs.map(d => d.data() as Appointment).filter(a => a.providerId === providerId);

    return {
      totalAppointments: pApts.length,
      pendingAppointments: pApts.filter(a => a.status === AppointmentStatus.PENDING).length,
      confirmedAppointments: pApts.filter(a => a.status === AppointmentStatus.CONFIRMED).length,
      completedAppointments: pApts.filter(a => a.status === AppointmentStatus.COMPLETED).length
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, null);
    throw error;
  }
}

export async function getAllUsers(): Promise<User[]> {
  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    return usersSnap.docs.map(d => {
      const u = d.data() as User;
      return { ...u, passwordHash: '********' };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'users');
    return [];
  }
}

export async function deleteUserAccount(id: string): Promise<void> {
  try {
    if (id === 'usr-admin') return;
    await deleteDoc(doc(db, 'users', id));

    const provsQ = query(collection(db, 'serviceProviders'), where('ownerUserId', '==', id));
    const provsSnap = await getDocs(provsQ);
    for (const d of provsSnap.docs) {
      await deleteDoc(doc(db, 'serviceProviders', d.id));
      const aptsQ = query(collection(db, 'appointments'), where('providerId', '==', d.id));
      const aptsSnap = await getDocs(aptsQ);
      for (const ad of aptsSnap.docs) {
        await deleteDoc(doc(db, 'appointments', ad.id));
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${id}`);
  }
}

// --- SYSTEM ACTIVITY LOGS ---

export async function getActivityLogs(): Promise<ActivityLog[]> {
  try {
    const snap = await getDocs(collection(db, 'activityLogs'));
    const logs = snap.docs.map(d => d.data() as ActivityLog);
    return logs.sort((a, b) => b.createdDate.localeCompare(a.createdDate));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'activityLogs');
    return [];
  }
}

export async function logActivity(action: string, details: string, operatorEmail: string): Promise<ActivityLog> {
  try {
    const id = 'log-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now();
    const newLog: ActivityLog = {
      id,
      action,
      details,
      operatorEmail,
      createdDate: new Date().toISOString()
    };
    await setDoc(doc(db, 'activityLogs', id), newLog);
    return newLog;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'activityLogs');
    throw error;
  }
}

// --- PLATFORM SETTINGS ---

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const dRef = doc(db, 'settings', 'platform_settings');
    const snap = await getDoc(dRef);
    if (snap.exists()) {
      return snap.data() as PlatformSettings;
    }
    // Return fallback settings if not seeded yet
    return {
      id: 'platform_settings',
      platformName: 'LocalLink',
      maintenanceMode: false,
      allowPublicRegistration: true,
      supportEmail: 'support@locallink.com',
      bannerMessage: 'Welcome to LocalLink service directory'
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/platform_settings');
    throw error;
  }
}

export async function updatePlatformSettings(data: Partial<PlatformSettings>): Promise<PlatformSettings> {
  try {
    const dRef = doc(db, 'settings', 'platform_settings');
    const snap = await getDoc(dRef);
    const current = snap.exists() ? (snap.data() as PlatformSettings) : {
      id: 'platform_settings',
      platformName: 'LocalLink',
      maintenanceMode: false,
      allowPublicRegistration: true,
      supportEmail: 'support@locallink.com',
      bannerMessage: 'Welcome to LocalLink service directory'
    };
    const updated = {
      ...current,
      ...data
    };
    await setDoc(dRef, updated);
    return updated;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/platform_settings');
    throw error;
  }
}
