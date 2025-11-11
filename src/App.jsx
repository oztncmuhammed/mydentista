import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { Layout } from './components/layout/Layout'
import { RouteGuard } from './components/RouteGuard'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Dashboard } from './pages/Dashboard'
import { Appointments } from './pages/Appointments'
import { Patients } from './pages/Patients'
import { MyPatients } from './pages/MyPatients'
import { Treatments } from './pages/Treatments'
import { TreatmentPlans } from './pages/TreatmentPlans'
import { Reports } from './pages/Reports'
import { Settings } from './pages/Settings'
import { Staff } from './pages/Staff'
import { Financial } from './pages/Financial'
import { Rooms } from './pages/Rooms'
import useAuthStore from './store/authStore'
import { USER_ROLES } from './utils/constants'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore()
  
  // Only show loader if we're actually loading AND we don't have cached auth state
  // This prevents showing loader when we have cached state
  if (isLoading && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }
  
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore()
  
  // If authenticated, redirect to dashboard immediately
  // Don't show loader if we're authenticated - just redirect
  if (isAuthenticated && !isLoading) {
    return <Navigate to="/" replace />
  }
  
  // Only show loader if we're still loading auth state
  // But don't block if we're not authenticated
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
        </div>
      </div>
    )
  }
  
  // Show public route if not authenticated
  return children
}

function App() {
  const { initAuth, fixUserRole, checkFirestore, testFirestoreConnection } = useAuthStore()

  useEffect(() => {
    // Initialize Firebase auth state listener
    initAuth()
    
    // Expose utility functions to window for debugging (development only)
    if (import.meta.env.DEV) {
      window.authStore = {
        fixUserRole,
        checkFirestore,
        testFirestoreConnection,
      };
      console.log("🔧 Development mode: Utility functions available:");
      console.log("  - window.authStore.testFirestoreConnection() - Test Firestore connection");
      console.log("  - window.authStore.checkFirestore() - Check Firestore connection and user data");
      console.log("  - window.authStore.fixUserRole('admin') - Fix user role in Firestore");
    }
  }, [initAuth, fixUserRole, checkFirestore, testFirestoreConnection])

  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={<Register />}
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route
            path="appointments"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DENTIST, USER_ROLES.RECEPTIONIST, USER_ROLES.ASSISTANT]}>
                <Appointments />
              </RouteGuard>
            }
          />
          <Route
            path="patients"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DENTIST]}>
                <Patients />
              </RouteGuard>
            }
          />
          <Route
            path="my-patients"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.DENTIST]}>
                <MyPatients />
              </RouteGuard>
            }
          />
          <Route
            path="treatment-plans"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.DENTIST]}>
                <TreatmentPlans />
              </RouteGuard>
            }
          />
          <Route
            path="treatments"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DENTIST]}>
                <Treatments />
              </RouteGuard>
            }
          />
          <Route
            path="staff"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN]}>
                <Staff />
              </RouteGuard>
            }
          />
          <Route
            path="financial"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN]}>
                <Financial />
              </RouteGuard>
            }
          />
          <Route
            path="rooms"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN]}>
                <Rooms />
              </RouteGuard>
            }
          />
          <Route
            path="reports"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DENTIST, USER_ROLES.RECEPTIONIST]}>
                <Reports />
              </RouteGuard>
            }
          />
          <Route
            path="settings"
            element={
              <RouteGuard allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.DENTIST, USER_ROLES.RECEPTIONIST, USER_ROLES.ASSISTANT]}>
                <Settings />
              </RouteGuard>
            }
          />
        </Route>
      </Routes>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </BrowserRouter>
  )
}

export default App

