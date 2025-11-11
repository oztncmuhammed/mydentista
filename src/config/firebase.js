import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { 
  getFirestore, 
  enableIndexedDbPersistence
} from 'firebase/firestore'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAYpgI5pVSrBeaxH204kaTXZZPF2ommJVg',
  authDomain: 'mydentista-4f3af.firebaseapp.com',
  projectId: 'mydentista-4f3af',
  storageBucket: 'mydentista-4f3af.firebasestorage.app',
  messagingSenderId: '410869451775',
  appId: '1:410869451775:web:6cfc0982805670c900b5ca',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app)

// Initialize Cloud Firestore and get a reference to the service
// Note: getFirestore() is lazy - it doesn't actually start Firestore until first use
export const db = getFirestore(app)

// Enable offline persistence for Firestore
// IMPORTANT: Persistence must be enabled BEFORE any Firestore operations
// However, if Firestore was already started by another module, we gracefully handle it
// Note: Network will be enabled by authStore.js when needed
if (typeof window !== 'undefined') {
  // Try to enable persistence (non-blocking)
  // If it fails, the app will still work (just without offline caching)
  enableIndexedDbPersistence(db)
    .then(() => {
      console.log('Firestore: ✅ Offline persistence enabled successfully')
    })
    .catch((err) => {
      // Handle persistence errors gracefully - don't block the app
      // These errors are non-critical and the app will work without persistence
      if (err.code === 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one tab at a time
        // This is expected behavior - only one tab can have persistence enabled
        console.info('Firestore: ℹ️ Persistence unavailable - Multiple tabs open (this is normal)')
      } else if (err.code === 'unimplemented') {
        // Browser doesn't support persistence (e.g., some mobile browsers)
        console.info('Firestore: ℹ️ Persistence not available in this browser')
      } else if (err.message?.includes('already been started') || 
                 err.message?.includes('persistence can no longer be enabled')) {
        // Firestore was already started (common in development with HMR)
        // This is not critical - app will work without offline persistence
        console.info('Firestore: ℹ️ Persistence skipped - Firestore already started')
        console.info('Firestore: This is normal in development mode with Hot Module Replacement')
      } else {
        // Other persistence errors (log but don't block)
        console.warn('Firestore: ⚠️ Persistence error:', err.message || err.code || err)
        console.info('Firestore: App will continue to work without offline persistence')
      }
    })
}

export default app

