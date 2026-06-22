/**
 * server.ts
 * Main backend server file handling REST APIs, initializing Firestore, and mounting Vite middleware.
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { 
  initializeFirebaseDatabase,
  getUserByEmail, 
  getUserById, 
  createUser, 
  updateUserProfile,
  getCategories, 
  addCategory, 
  deleteCategory,
  getProviders, 
  getProviderById, 
  getProviderByOwnerId, 
  createServiceProvider, 
  updateServiceProvider, 
  approveOrRejectProvider, 
  toggleProviderSuspension,
  getAppointments, 
  createAppointment, 
  updateAppointmentStatus, 
  getReviewsForProvider, 
  addReview, 
  getPlatformStats, 
  getProviderStats, 
  getAllUsers,
  deleteUserAccount,
  hashPassword,
  getActivityLogs,
  logActivity,
  getPlatformSettings,
  updatePlatformSettings,
  updateUserPasswordHash
} from './src/dbService.js';
import { AppointmentStatus, UserRole } from './src/types.js';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from './src/firebase.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // -- INITIALIZE FIREBASE PERSISTENCE SEEDING --
  try {
    await initializeFirebaseDatabase();
  } catch (err) {
    console.error('[LocalLink] Database initialization / auto-seeding failure:', err);
  }

  // -- AUTHENTICATION ENDPOINTS --
  
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      console.log(`[LocalLink Auth] Login attempt for email: "${email}"`);
      let user = await getUserByEmail(email);
      let isMatch = false;

      if (user) {
        console.log('[LocalLink Auth] User record retrieved from DB:', JSON.stringify(user));

        // Check multiple potential fields for password storage ('passwordHash', 'password') both hashed and plain
        const dbHash = user.passwordHash;
        const dbPlain = (user as any).password;
        const submittedHash = hashPassword(password);

        isMatch = !!(
          (dbHash && dbHash === password) ||
          (dbHash && dbHash === submittedHash) ||
          (dbPlain && dbPlain === password) ||
          (dbPlain && dbPlain === submittedHash)
        );
      }

      // Fallback: If not matches locally or user not found, try Firebase Authentication
      if (!isMatch) {
        console.log(`[LocalLink Auth] Local match failed or user not found. Trying Firebase Auth fallback for "${email}"...`);
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          console.log(`[LocalLink Auth] Firebase Auth verification succeeded for "${email}"!`);
          isMatch = true;

          // Perform a secondary check against the Firestore 'users' collection to ensure accurate role and profile retrieval
          console.log(`[LocalLink Auth] Performing secondary check against Firestore 'users' collection...`);
          const firestoreUser = await getUserByEmail(email);

          if (!firestoreUser) {
            console.log(`[LocalLink Auth] User matching "${email}" not found in Firestore. Autocreating user record with custom UID "${userCredential.user.uid}"...`);
            user = await createUser({
              name: userCredential.user.displayName || email.split('@')[0],
              email: email,
              passwordHash: password, // This will be hashed on save
              role: UserRole.CUSTOMER
            }, userCredential.user.uid);
          } else {
            console.log(`[LocalLink Auth] Secondary check found Firestore profile. Merging stored profile and role data for "${email}".`);
            user = {
              ...firestoreUser
            };
            
            // Sync updated password to Firestore for convenience in future logins
            console.log(`[LocalLink Auth] Syncing updated password to Firestore for "${email}"...`);
            await updateUserPasswordHash(firestoreUser.id, hashPassword(password));
            user.passwordHash = hashPassword(password);
          }
        } catch (fbErr: any) {
          console.warn(`[LocalLink Auth] Firebase Auth verification fallback failed for "${email}":`, fbErr.message);
        }
      }

      if (!isMatch || !user) {
        console.warn(`[LocalLink Auth] Login failed: Invalid email or password for "${email}".`);
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      // Check if platform is in maintenance mode and user is not an admin
      const settings = await getPlatformSettings();
      if (settings.maintenanceMode && (user.role as string) !== 'admin' && (user.role as string) !== 'superadmin') {
        console.warn(`[LocalLink Auth] Login blocked: Platform in maintenance mode for user "${email}".`);
        return res.status(403).json({ error: 'Platform is currently undergoing scheduled maintenance. Please try again later.' });
      }

      console.log(`[LocalLink Auth] Login successful for email "${email}" (Role: ${user.role}).`);

      // Return user without credentials
      const { passwordHash, ...safeUser } = user as any;
      if ('password' in safeUser) {
        delete safeUser.password;
      }
      res.json({ user: safeUser });
    } catch (err: any) {
      console.error(`[LocalLink Auth] Login exception:`, err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, role } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }

      // Block registration if role is admin or superadmin
      if (role === 'admin' || role === 'superadmin' || role === 'SuperAdmin') {
        return res.status(403).json({ error: 'Public registration of administrator or SuperAdmin accounts is strictly forbidden.' });
      }

      const settings = await getPlatformSettings();
      if (!settings.allowPublicRegistration) {
        return res.status(403).json({ error: 'New user registrations are currently disabled by the SuperAdmin' });
      }

      const existingUser = await getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'Email is already registered' });
      }

      let authUserUid: string | undefined = undefined;
      try {
        console.log(`[LocalLink Auth] Registering user "${email}" in Firebase Authentication...`);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        authUserUid = userCredential.user.uid;
        console.log(`[LocalLink Auth] Successfully registered "${email}" in Firebase Authentication with UID: ${authUserUid}`);
      } catch (authErr: any) {
        console.warn(`[LocalLink Auth] Firebase Authentication registration warning (continuing to Firestore):`, authErr.message);
      }

      const newUser = await createUser({
        name,
        email,
        passwordHash: password,
        role: role || UserRole.CUSTOMER
      }, authUserUid);

      const { passwordHash, ...safeUser } = newUser;
      res.status(201).json({ user: safeUser });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/update-profile', async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Session missing' });
      }

      const { name, email } = req.body;
      if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
      }

      const updatedUser = await updateUserProfile(userId, name, email);
      const { passwordHash, ...safeUser } = updatedUser;
      res.json({ user: safeUser });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/auth/me', async (req, res) => {
    try {
      const userId = (req.headers['x-user-id'] || req.headers['X-User-Id']) as string;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Session ID is missing' });
      }

      const user = await getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: 'User account not found' });
      }

      const { passwordHash, ...safeUser } = user as any;
      if ('password' in safeUser) {
        delete safeUser.password;
      }
      res.json({ user: safeUser });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/provider-register', async (req, res) => {
    try {
      const { 
        name, email, password, // User fields
        serviceName, categoryId, description, address, city, phone, workingHours // Provider fields
      } = req.body;

      if (!name || !email || !password || !serviceName || !categoryId || !address || !city || !phone) {
        return res.status(400).json({ error: 'All primary registration fields are required' });
      }

      const existingUser = await getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'Email is already in use by another user' });
      }

      let authUserUid: string | undefined = undefined;
      try {
        console.log(`[LocalLink Auth] Registering provider "${email}" in Firebase Authentication...`);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        authUserUid = userCredential.user.uid;
        console.log(`[LocalLink Auth] Successfully registered provider "${email}" in Firebase Authentication with UID: ${authUserUid}`);
      } catch (authErr: any) {
        console.warn(`[LocalLink Auth] Firebase Authentication provider registration warning (continuing to Firestore):`, authErr.message);
      }

      // Create raw User
      const newOwner = await createUser({
        name,
        email,
        passwordHash: password,
        role: UserRole.PROVIDER
      }, authUserUid);

      // Create Service Provider profile (Pending by default so Super Admin can approve/review)
      const providerProfile = await createServiceProvider({
        ownerUserId: newOwner.id,
        serviceName,
        categoryId,
        description: description || '',
        address,
        city,
        phone,
        email: email, // Default business email to register email
        workingHours: workingHours || '09:00 - 17:00',
        status: req.body.status || 'Pending' // Use Pending unless overridden
      });

      res.status(201).json({ 
        message: 'Provider registered successfully. Awaiting approval by administrator.',
        user: { id: newOwner.id, name: newOwner.name, email: newOwner.email, role: newOwner.role },
        provider: providerProfile
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // -- CATEGORIES API --
  app.get('/api/categories', async (req, res) => {
    try {
      const cats = await getCategories();
      res.json(cats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/categories', requireSuperAdmin, async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ error: 'Category name is required' });
      const newCat = await addCategory(name);
      const operator = (req as any).user;
      await logActivity('Create Category', `Registered new service category "${name}"`, operator.email);
      res.status(201).json(newCat);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/categories/:id', requireSuperAdmin, async (req, res) => {
    try {
      await deleteCategory(req.params.id);
      const operator = (req as any).user;
      await logActivity('Delete Category', `Erased service category with ID "${req.params.id}"`, operator.email);
      res.json({ success: true, message: 'Category deleted' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // -- SERVICE PROVIDERS API --
  app.get('/api/services', async (req, res) => {
    try {
      const { categoryId, search, city } = req.query;
      const providers = await getProviders(categoryId as string, search as string, city as string);
      res.json(providers);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/services/owner/:ownerId', async (req, res) => {
    try {
      const provider = await getProviderByOwnerId(req.params.ownerId);
      if (!provider) {
        return res.status(404).json({ error: 'Provider profile not found for this user.' });
      }
      res.json(provider);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/services/:id', async (req, res) => {
    try {
      const provider = await getProviderById(req.params.id);
      if (!provider) return res.status(404).json({ error: 'Service Provider not found' });
      res.json(provider);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/services/:id', async (req, res) => {
    try {
      const pIdx = req.params.id;
      const updateData = req.body;
      const updated = await updateServiceProvider(pIdx, updateData);
      res.json(updated);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  // -- APPOINTMENTS API --
  app.get('/api/appointments', async (req, res) => {
    try {
      const { userId, providerId, status } = req.query;
      const appointments = await getAppointments({
        userId: userId as string,
        providerId: providerId as string,
        status: status as string
      });
      res.json(appointments);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/appointments', async (req, res) => {
    try {
      const { userId, providerId, appointmentDate, timeSlot, notes } = req.body;
      if (!userId || !providerId || !appointmentDate || !timeSlot) {
        return res.status(400).json({ error: 'Missing required appointment properties' });
      }

      const newApt = await createAppointment(userId, providerId, appointmentDate, timeSlot, notes);
      res.status(201).json(newApt);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/appointments/:id/status', async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }
      const updated = await updateAppointmentStatus(req.params.id, status as AppointmentStatus);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // -- REVIEWS API --
  app.get('/api/reviews/:providerId', async (req, res) => {
    try {
      const reviews = await getReviewsForProvider(req.params.providerId);
      res.json(reviews);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/reviews', async (req, res) => {
    try {
      const { userId, providerId, rating, comment } = req.body;
      if (!userId || !providerId || !rating || !comment) {
        return res.status(400).json({ error: 'UserId, ProviderId, Rating, and Comment are required' });
      }
      const newReview = await addReview(userId, providerId, Number(rating), comment);
      res.status(201).json(newReview);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // -- SUPERADMIN ROLE AUTHORIZATION MIDDLEWARE --
  async function requireSuperAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized: Session missing' });
      }
      const user = await getUserById(userId);
      if (!user || ((user.role as string) !== 'superadmin' && (user.role as string) !== 'admin')) {
        return res.status(403).json({ error: 'Access denied. Administrator or SuperAdmin privileges required.' });
      }
      // Attach user object for auditing / logs
      (req as any).user = user;
      next();
    } catch (err: any) {
      res.status(500).json({ error: 'Authorization middleware check failed: ' + err.message });
    }
  }

  // -- SYSTEM/ADMIN ACTIONS API --
  app.get('/api/admin/users', requireSuperAdmin, async (req, res) => {
    try {
      const users = await getAllUsers();
      res.json(users);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/admin/users/:id', requireSuperAdmin, async (req, res) => {
    try {
      const operator = (req as any).user;
      await deleteUserAccount(req.params.id);
      await logActivity('Delete User Account', `Permanently deleted user account with ID ${req.params.id}`, operator.email);
      res.json({ success: true, message: 'User account and associated data deleted permanently' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/providers/:id/approve', requireSuperAdmin, async (req, res) => {
    try {
      const operator = (req as any).user;
      const updated = await approveOrRejectProvider(req.params.id, true);
      await logActivity('Provider Approved', `Approved service business profile for "${updated.serviceName}"`, operator.email);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/providers/:id/reject', requireSuperAdmin, async (req, res) => {
    try {
      const operator = (req as any).user;
      const updated = await approveOrRejectProvider(req.params.id, false);
      await logActivity('Provider Rejected', `Rejected service business profile for "${updated.serviceName}"`, operator.email);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/providers/:id/toggle-suspend', requireSuperAdmin, async (req, res) => {
    try {
      const operator = (req as any).user;
      const updated = await toggleProviderSuspension(req.params.id);
      await logActivity('Toggle Provider State', `Suspension state toggled for provider "${updated.serviceName}" (new status: ${updated.status})`, operator.email);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/stats', requireSuperAdmin, async (req, res) => {
    try {
      const stats = await getPlatformStats();
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/activity-logs', requireSuperAdmin, async (req, res) => {
    try {
      const logs = await getActivityLogs();
      res.json(logs);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/admin/settings', requireSuperAdmin, async (req, res) => {
    try {
      const settings = await getPlatformSettings();
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/settings', requireSuperAdmin, async (req, res) => {
    try {
      const operator = (req as any).user;
      const settings = await updatePlatformSettings(req.body);
      await logActivity('Update Platform Settings', `Platform settings saved: Maintenance=${settings.maintenanceMode}, SignupsAllowed=${settings.allowPublicRegistration}`, operator.email);
      res.json(settings);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/provider/:id/stats', async (req, res) => {
    try {
      const stats = await getProviderStats(req.params.id);
      res.json(stats);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite Integration for Serving Assets & Client SPA routes
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LocalLink] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('[LocalLink] FAILED to start server:', err);
});
