import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  enableNetwork,
  disableNetwork,
} from "firebase/firestore";
import { auth, db } from "../config/firebase";
import { USER_ROLES } from "../utils/constants";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      isRegistering: false, // Flag to prevent auth state updates during registration

      // Initialize auth state listener
      initAuth: () => {
        // Immediately set loading to false if we have cached auth state
        // This allows the app to render quickly on page refresh
        const cachedState = get();
        if (cachedState.user && cachedState.isAuthenticated) {
          // We have cached state, show it immediately without waiting for Firebase
          set({ isLoading: false });
        } else {
          // No cached state, set a timeout to force loading to false after 300ms
          // This prevents indefinite loading if Firebase is slow or offline
          setTimeout(() => {
            const currentState = get();
            if (currentState.isLoading) {
              set({ isLoading: false });
            }
          }, 300);
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          // Skip auth state updates if we're in the middle of registration
          // This prevents the listener from setting user as authenticated after createUserWithEmailAndPassword
          // get() always returns the latest state, so this should work correctly
          const currentState = get();
          if (currentState.isRegistering) {
            console.log(
              "Skipping auth state update - registration in progress"
            );
            return;
          }

          if (firebaseUser) {
            // Always fetch user data from Firestore to ensure we have the correct role
            // This is critical because:
            // 1. RECEPTIONIST is the default role and might be wrong
            // 2. Persisted data might be outdated or incorrect
            // 3. We need to verify the role from the source of truth (Firestore)
            const existingUser = currentState.user;
            const isSameUser =
              existingUser && existingUser.id === firebaseUser.uid;

            // If user has RECEPTIONIST role (default) or no role, always fetch from Firestore
            // because it might be incorrect (user could be admin, dentist, etc.)
            const needsRoleVerification =
              !isSameUser ||
              !existingUser?.role ||
              existingUser.role === USER_ROLES.RECEPTIONIST;

            // CRITICAL: Enable network first to ensure Firestore is online
            try {
              await enableNetwork(db);
            } catch (networkError) {
              console.warn(
                "onAuthStateChanged: Could not enable network:",
                networkError
              );
            }

            // Always fetch from Firestore, but use longer timeout if role needs verification
            // This ensures we get the correct role, especially for admin users
            try {
              const firestorePromise = getDoc(
                doc(db, "users", firebaseUser.uid)
              );
              // Use longer timeout if role needs verification (RECEPTIONIST might be wrong)
              // Increased timeout to handle slow connections
              const timeoutDuration = needsRoleVerification ? 10000 : 5000; // 10s for verification, 5s otherwise
              let timeoutOccurred = false;
              const timeoutPromise = new Promise((resolve) => {
                setTimeout(() => {
                  timeoutOccurred = true;
                  resolve(null);
                }, timeoutDuration);
              });

              const userDocResult = await Promise.race([
                firestorePromise,
                timeoutPromise,
              ]);

              if (userDocResult && userDocResult.exists()) {
                // Successfully loaded from Firestore
                const userData = userDocResult.data();
                const newUser = {
                  id: firebaseUser.uid,
                  name: firebaseUser.displayName || userData.name,
                  email: firebaseUser.email,
                  role: userData.role || USER_ROLES.RECEPTIONIST,
                };

                // Always update if role needs verification OR if role changed
                // This ensures admin users get their correct role even if persisted data was wrong
                const shouldUpdate =
                  needsRoleVerification ||
                  !isSameUser ||
                  !existingUser?.role ||
                  existingUser.role !== newUser.role;

                if (shouldUpdate) {
                  console.log(
                    "onAuthStateChanged: Updating user role from Firestore:",
                    {
                      userId: firebaseUser.uid,
                      oldRole: existingUser?.role,
                      newRole: newUser.role,
                      needsVerification: needsRoleVerification,
                    }
                  );

                  set({
                    user: newUser,
                    isAuthenticated: true,
                    isLoading: false,
                  });
                }
              } else if (timeoutOccurred) {
                // Timeout occurred - CRITICAL: Don't trust RECEPTIONIST role from existing state
                // It might be wrong if Firestore hasn't loaded yet
                console.error(
                  "onAuthStateChanged: ❌ Firestore timeout! Cannot verify user role.",
                  {
                    userId: firebaseUser.uid,
                    existingRole: existingUser?.role,
                    isNewUser: !isSameUser,
                  }
                );

                // ALWAYS try to fetch from Firestore in background for ALL users
                // This is critical because timeout doesn't mean the data doesn't exist
                console.warn(
                  "onAuthStateChanged: Firestore timeout, but trying to fetch in background..."
                );

                // Try to fetch from Firestore in background without blocking UI
                // Use multiple retries with increasing delays
                const backgroundFetch = async (retryCount = 0) => {
                  try {
                    console.log(
                      `onAuthStateChanged: Background fetch attempt ${
                        retryCount + 1
                      }/5...`
                    );

                    // Enable network before fetching
                    try {
                      await enableNetwork(db);
                    } catch (networkError) {
                      console.warn(
                        "onAuthStateChanged: Could not enable network for background fetch:",
                        networkError
                      );
                    }

                    const userDoc = await Promise.race([
                      getDoc(doc(db, "users", firebaseUser.uid)),
                      new Promise(
                        (resolve) => setTimeout(() => resolve(null), 15000) // 15 second timeout for background fetch
                      ),
                    ]);

                    if (userDoc && userDoc.exists()) {
                      const userData = userDoc.data();
                      const currentState = get();
                      const currentUser = currentState.user;

                      console.log(
                        "onAuthStateChanged: ✅ Background fetch successful!",
                        {
                          userId: firebaseUser.uid,
                          role: userData.role,
                          name: userData.name,
                        }
                      );

                      // Update state with Firestore data
                      set({
                        user: {
                          id: firebaseUser.uid,
                          name:
                            firebaseUser.displayName ||
                            userData.name ||
                            "Kullanıcı",
                          email: firebaseUser.email,
                          role: userData.role || USER_ROLES.RECEPTIONIST,
                        },
                        isAuthenticated: true,
                        isLoading: false,
                      });

                      console.log(
                        "onAuthStateChanged: ✅ User role updated from background fetch:",
                        userData.role
                      );
                    } else if (retryCount < 4) {
                      // Retry if document not found (might be slow to create)
                      console.log(
                        `onAuthStateChanged: Document not found, retrying in ${
                          (retryCount + 1) * 2
                        } seconds...`
                      );
                      setTimeout(
                        () => backgroundFetch(retryCount + 1),
                        (retryCount + 1) * 2000
                      );
                    } else {
                      console.error(
                        "onAuthStateChanged: ❌ Background fetch failed after 5 attempts"
                      );
                      console.error(
                        "onAuthStateChanged: User document may not exist in Firestore"
                      );
                    }
                  } catch (err) {
                    console.error(
                      `onAuthStateChanged: Background fetch error (attempt ${
                        retryCount + 1
                      }):`,
                      err
                    );
                    if (retryCount < 4) {
                      setTimeout(
                        () => backgroundFetch(retryCount + 1),
                        (retryCount + 1) * 2000
                      );
                    }
                  }
                };

                // Start background fetch
                backgroundFetch();

                // Only set basic auth state if user doesn't exist yet
                // But don't set RECEPTIONIST as default - wait for Firestore
                if (!isSameUser) {
                  console.warn(
                    "onAuthStateChanged: New user detected but Firestore timeout.",
                    "Setting temporary state. Background fetch will update role when available."
                  );
                  set({
                    user: {
                      id: firebaseUser.uid,
                      name: firebaseUser.displayName || "Kullanıcı",
                      email: firebaseUser.email,
                      role: USER_ROLES.RECEPTIONIST, // Temporary - will be updated by background fetch
                    },
                    isAuthenticated: true,
                    isLoading: false,
                  });
                }
              } else {
                // User document doesn't exist in Firestore - this is a new user
                // Only create if we're sure the document doesn't exist (not just timeout)
                try {
                  const newUser = {
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName || "Kullanıcı",
                    email: firebaseUser.email,
                    role: USER_ROLES.RECEPTIONIST,
                  };
                  await setDoc(doc(db, "users", firebaseUser.uid), {
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role,
                    createdAt: new Date().toISOString(),
                  });
                  set({
                    user: newUser,
                    isAuthenticated: true,
                    isLoading: false,
                  });
                } catch (createError) {
                  // If offline and can't create document, use default values
                  const isOfflineCreateError =
                    createError.code === "unavailable" ||
                    createError.code === "failed-precondition" ||
                    createError.message?.includes("offline") ||
                    createError.message?.includes("network");

                  if (isOfflineCreateError) {
                    // Silently use default values when offline
                    // Document will be created when connection is restored
                    set({
                      user: {
                        id: firebaseUser.uid,
                        name: firebaseUser.displayName || "Kullanıcı",
                        email: firebaseUser.email,
                        role: USER_ROLES.RECEPTIONIST,
                      },
                      isAuthenticated: true,
                      isLoading: false,
                    });
                  } else {
                    throw createError;
                  }
                }
              }
            } catch (error) {
              // Handle offline errors gracefully
              // Check for various offline/network error codes
              const isOfflineError =
                error.code === "unavailable" ||
                error.code === "failed-precondition" ||
                error.message?.includes("offline") ||
                error.message?.includes("network") ||
                error.code === "cancelled";

              if (isOfflineError) {
                // Firestore is offline - try to use persisted user data from localStorage
                // Silently handle offline errors (no console spam)

                const persistedState = get();

                // If we have persisted user data and it matches the current Firebase user, use it
                if (
                  persistedState.user &&
                  persistedState.user.id === firebaseUser.uid
                ) {
                  set({
                    user: persistedState.user,
                    isAuthenticated: true,
                    isLoading: false,
                  });
                } else {
                  // Use Firebase user info as fallback (from auth, not Firestore)
                  set({
                    user: {
                      id: firebaseUser.uid,
                      name: firebaseUser.displayName || "Kullanıcı",
                      email: firebaseUser.email,
                      role: USER_ROLES.RECEPTIONIST, // Default role when offline
                    },
                    isAuthenticated: true,
                    isLoading: false,
                  });
                }
              } else {
                // Other errors (permission denied, etc.) - log actual errors
                // Only log in development to avoid console spam
                if (import.meta.env.DEV) {
                  console.error(
                    "Error fetching user data:",
                    error.code || error.message || error
                  );
                }
                // Still allow user to proceed with auth info if it's not a critical error
                set({
                  user: {
                    id: firebaseUser.uid,
                    name: firebaseUser.displayName || "Kullanıcı",
                    email: firebaseUser.email,
                    role: USER_ROLES.RECEPTIONIST,
                  },
                  isAuthenticated: true,
                  isLoading: false,
                });
              }
            }
          } else {
            // User signed out - only update state if not registering
            // During registration, we handle state manually
            const currentState = get();
            if (!currentState.isRegistering) {
              set({
                user: null,
                isAuthenticated: false,
                isLoading: false,
              });
            }
          }
        });

        // Return unsubscribe function for cleanup (optional)
        return unsubscribe;
      },

      register: async (userData) => {
        // Set flag to prevent listener from updating state during registration
        set({ isRegistering: true });

        try {
          // Create user - this will auto-sign-in and trigger onAuthStateChanged
          // But listener will skip because isRegistering is true
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            userData.email,
            userData.password
          );

          const userId = userCredential.user.uid;

          // CRITICAL: Wait for Firestore to save user data, especially the role
          // This ensures the role is saved before the user logs in
          // Use retry mechanism to ensure the role is saved correctly
          console.log(
            "Register: Saving user data to Firestore with role:",
            userData.role
          );
          console.log(
            "Register: User ID:",
            userId,
            "Expected role:",
            userData.role
          );

          let firestoreSuccess = false;
          let savedRole = null;

          // CRITICAL: Enable network first to ensure Firestore is online
          console.log("Register: Ensuring Firestore network is enabled...");
          try {
            await enableNetwork(db);
            console.log("Register: ✅ Firestore network enabled");
          } catch (networkError) {
            console.warn(
              "Register: ⚠️ Could not enable Firestore network:",
              networkError
            );
            console.warn(
              "Register: Firestore may be offline. Check your internet connection."
            );
          }

          // Try to save to Firestore with retry mechanism
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              console.log(
                `Register: Attempt ${attempt}/3 - Saving to Firestore...`
              );

              // Ensure network is enabled before each attempt
              try {
                await enableNetwork(db);
                console.log(
                  `Register: ✅ Network enabled for attempt ${attempt}`
                );
              } catch (networkError) {
                console.warn(
                  `Register: Network enable failed (attempt ${attempt}):`,
                  networkError
                );
              }

              // Step 1: Update Firebase Auth profile (this is usually fast)
              console.log(`Register: Updating Firebase Auth profile...`);
              try {
                await updateProfile(userCredential.user, {
                  displayName: userData.name,
                });
                console.log(`Register: ✅ Firebase Auth profile updated`);
              } catch (profileError) {
                console.error(
                  `Register: ❌ Profile update error:`,
                  profileError
                );
                console.error(
                  `Register: Profile error code:`,
                  profileError.code
                );
                console.error(
                  `Register: Profile error message:`,
                  profileError.message
                );
                // Don't fail registration if profile update fails - it's not critical
              }

              // Step 2: Save user data to Firestore (this is the critical operation)
              console.log(`Register: Saving user data to Firestore...`);
              console.log(
                `Register: User ID: ${userId}, Role: ${userData.role}`
              );

              // Use a longer timeout and better error handling
              const setDocPromise = setDoc(
                doc(db, "users", userId),
                {
                  name: userData.name,
                  email: userData.email,
                  role: userData.role, // CRITICAL: Save the role to Firestore
                  createdAt: new Date().toISOString(),
                },
                { merge: false } // Don't merge - overwrite if exists
              );

              // Create timeout promise that rejects instead of resolving
              const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => {
                  reject(new Error("FIRESTORE_TIMEOUT"));
                }, 15000); // 15 second timeout (increased from 10s)
              });

              // Wait for Firestore write with timeout
              try {
                await Promise.race([setDocPromise, timeoutPromise]);
                console.log(
                  `Register: ✅ Firestore write successful (attempt ${attempt})`
                );
              } catch (writeError) {
                // Check if it's a timeout or a real Firestore error
                if (writeError.message === "FIRESTORE_TIMEOUT") {
                  console.error(
                    `Register: ❌ Attempt ${attempt} timed out after 15 seconds`
                  );
                  console.error(`Register: This usually indicates:`);
                  console.error(`  1. Slow internet connection`);
                  console.error(
                    `  2. Firestore Security Rules blocking the write`
                  );
                  console.error(`  3. Firestore service issues`);

                  if (attempt < 3) {
                    console.log(`Register: Retrying...`);
                    await new Promise((resolve) => setTimeout(resolve, 3000));
                    continue;
                  } else {
                    console.error("Register: ❌ All attempts timed out!");
                    // Throw to trigger the outer catch block
                    throw new Error("All Firestore write attempts timed out");
                  }
                } else {
                  // Real Firestore error - log it and re-throw
                  console.error(
                    `Register: ❌ Firestore write error:`,
                    writeError
                  );
                  console.error(`Register: Error code:`, writeError.code);
                  console.error(`Register: Error message:`, writeError.message);

                  // Check for permission errors
                  if (writeError.code === "permission-denied") {
                    console.error(`Register: ❌ PERMISSION DENIED!`);
                    console.error(
                      `Register: Firestore Security Rules are blocking this write.`
                    );
                    console.error(
                      `Register: Check Firebase Console > Firestore > Rules`
                    );
                    console.error(
                      `Register: Rule should allow: request.auth.uid == userId`
                    );
                    console.error(`Register: Current user ID: ${userId}`);
                  }

                  // Re-throw to trigger retry or final error handling
                  throw writeError;
                }
              }

              // Step 3: Verify the role was saved correctly with retry
              console.log(`Register: Verifying saved data...`);
              let verifySuccess = false;
              for (let verifyAttempt = 1; verifyAttempt <= 5; verifyAttempt++) {
                try {
                  console.log(
                    `Register: Verification attempt ${verifyAttempt}/5...`
                  );
                  const verifyDoc = await Promise.race([
                    getDoc(doc(db, "users", userId)),
                    new Promise((resolve) =>
                      setTimeout(() => resolve(null), 8000)
                    ),
                  ]);

                  if (verifyDoc && verifyDoc.exists()) {
                    const savedData = verifyDoc.data();
                    savedRole = savedData.role;
                    console.log(
                      `Register: ✅ Verified - Role in Firestore:`,
                      savedData.role
                    );

                    if (savedData.role === userData.role) {
                      console.log(
                        "Register: ✅ Role matches! Registration successful."
                      );
                      verifySuccess = true;
                      firestoreSuccess = true;
                      break;
                    } else {
                      console.error(
                        "Register: ❌ Role mismatch!",
                        "Expected:",
                        userData.role,
                        "Got:",
                        savedData.role
                      );
                      // Role doesn't match - try to fix it
                      if (verifyAttempt < 5) {
                        console.log(
                          "Register: Attempting to fix role mismatch..."
                        );
                        try {
                          await setDoc(
                            doc(db, "users", userId),
                            { role: userData.role },
                            { merge: true }
                          );
                          await new Promise((resolve) =>
                            setTimeout(resolve, 2000)
                          );
                          continue; // Retry verification
                        } catch (fixError) {
                          console.error(
                            "Register: Error fixing role:",
                            fixError
                          );
                        }
                      }
                    }
                  } else if (verifyAttempt < 5) {
                    console.log(
                      `Register: Document not found, retrying verification...`
                    );
                    await new Promise((resolve) => setTimeout(resolve, 2000));
                  }
                } catch (verifyError) {
                  console.warn(
                    `Register: Verification error (attempt ${verifyAttempt}):`,
                    verifyError
                  );
                  if (verifyAttempt < 5) {
                    await new Promise((resolve) => setTimeout(resolve, 2000));
                  }
                }
              }

              if (verifySuccess) {
                break; // Success, exit retry loop
              } else if (attempt < 3) {
                console.log(
                  "Register: Verification failed, retrying Firestore write..."
                );
                await new Promise((resolve) => setTimeout(resolve, 2000));
              }
            } catch (firestoreError) {
              console.error(
                `Register: ❌ Firestore error (attempt ${attempt}):`,
                firestoreError
              );
              console.error(`Register: Error code:`, firestoreError.code);
              console.error(`Register: Error message:`, firestoreError.message);

              // Check if it's an offline error
              const isOfflineError =
                firestoreError.code === "unavailable" ||
                firestoreError.message?.includes("offline") ||
                firestoreError.message?.includes("network") ||
                firestoreError.code === "failed-precondition";

              if (isOfflineError) {
                console.error(
                  "Register: ❌ Firestore is OFFLINE! Please check your internet connection."
                );
                console.error(
                  "Register: User is created in Auth, but Firestore write failed due to offline status."
                );
                // Try to enable network for next attempt
                if (attempt < 3) {
                  console.log(
                    `Register: Attempting to enable network and retry...`
                  );
                  try {
                    await enableNetwork(db);
                    console.log("Register: Network enabled, retrying...");
                  } catch (networkError) {
                    console.error(
                      "Register: Could not enable network:",
                      networkError
                    );
                  }
                  await new Promise((resolve) => setTimeout(resolve, 3000));
                }
              } else if (attempt < 3) {
                console.log(`Register: Retrying after error...`);
                await new Promise((resolve) => setTimeout(resolve, 2000));
              }
            }
          }

          if (!firestoreSuccess) {
            console.error(
              "Register: ❌ CRITICAL: Could not save user data to Firestore!"
            );
            console.error(
              "Register: User is created in Auth, but Firestore save failed."
            );
            console.error(
              "Register: User ID:",
              userId,
              "Expected role:",
              userData.role
            );
            console.error("Register: ⚠️ POSSIBLE CAUSES:");
            console.error(
              "  1. Firestore is offline (check internet connection)"
            );
            console.error("  2. Firestore security rules preventing write");
            console.error("  3. Firestore network timeout");
            console.error("Register: 💡 SOLUTION:");
            console.error("  - Check your internet connection");
            console.error(
              "  - Check Firestore security rules in Firebase Console"
            );
            console.error(
              "  - After fixing connection, use: window.authStore.fixUserRole('admin')"
            );
            // Don't throw - user is still created in Auth
            // They can fix the role later using fixUserRole()
          } else {
            console.log(
              "Register: ✅ SUCCESS! User data saved and verified in Firestore!"
            );
            console.log("Register: Saved role:", savedRole || userData.role);
          }

          // Clear auth state and sign out
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            isRegistering: false,
          });

          // Sign out the user
          await signOut(auth).catch((err) => {
            console.warn("Sign out error (non-critical):", err);
          });

          // Return success
          return {
            success: true,
            user: {
              id: userId,
              name: userData.name,
              email: userData.email,
              role: userData.role,
            },
          };
        } catch (error) {
          console.error("Registration error:", error);

          // Reset flag on error
          set({ isRegistering: false });

          let errorMessage = "Kayıt başarısız. Lütfen tekrar deneyin.";

          if (error.code === "auth/email-already-in-use") {
            errorMessage = "Bu email adresi zaten kullanılıyor";
          } else if (error.code === "auth/weak-password") {
            errorMessage = "Şifre çok zayıf. En az 6 karakter olmalıdır";
          } else if (error.code === "auth/invalid-email") {
            errorMessage = "Geçersiz email adresi";
          }

          return {
            success: false,
            error: errorMessage,
          };
        }
      },

      login: async (credentials) => {
        try {
          const userCredential = await signInWithEmailAndPassword(
            auth,
            credentials.email,
            credentials.password
          );

          const userId = userCredential.user.uid;

          // CRITICAL: Enable network first to ensure Firestore is online
          console.log("Login: Ensuring Firestore network is enabled...");
          try {
            await enableNetwork(db);
            console.log("Login: ✅ Firestore network enabled");
          } catch (networkError) {
            console.warn(
              "Login: ⚠️ Could not enable Firestore network:",
              networkError
            );
            console.warn(
              "Login: Firestore may be offline. Check your internet connection."
            );
          }

          // CRITICAL: Always fetch user data from Firestore first
          // This ensures we get the correct role, especially for admin users
          // Try multiple times with increasing timeouts
          let userData = null;
          let firestoreSuccess = false;

          // Try to fetch from Firestore with retries
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              console.log(
                `Login: Attempting to fetch user data from Firestore (attempt ${attempt}/3) for user:`,
                userId
              );

              // Ensure network is enabled before each attempt
              try {
                await enableNetwork(db);
              } catch (networkError) {
                console.warn(
                  `Login: Network enable failed (attempt ${attempt}):`,
                  networkError
                );
              }

              const firestorePromise = getDoc(doc(db, "users", userId));
              const timeoutDuration = attempt * 3000; // 3s, 6s, 9s
              const timeoutPromise = new Promise((resolve) => {
                setTimeout(() => resolve(null), timeoutDuration);
              });

              const userDocResult = await Promise.race([
                firestorePromise,
                timeoutPromise,
              ]);

              if (userDocResult && userDocResult.exists) {
                userData = userDocResult.data();
                firestoreSuccess = true;
                console.log(
                  `Login: Successfully loaded user data from Firestore (attempt ${attempt}):`,
                  {
                    userId,
                    role: userData.role,
                    name: userData.name,
                    email: userData.email,
                  }
                );
                break; // Success, exit retry loop
              } else if (userDocResult === null) {
                // Timeout occurred
                console.warn(
                  `Login: Firestore timeout on attempt ${attempt} (${timeoutDuration}ms)`
                );
                if (attempt < 3) {
                  console.log(`Login: Retrying...`);
                  continue; // Try again
                }
              } else {
                // Document doesn't exist
                console.error(
                  "Login: User document not found in Firestore for user:",
                  userId
                );
                console.error(
                  "Login: This should not happen for registered users. User may not be properly registered."
                );
                break; // Don't retry if document doesn't exist
              }
            } catch (firestoreError) {
              console.error(
                `Login: Firestore read error on attempt ${attempt}:`,
                firestoreError
              );
              console.error(`Login: Error code:`, firestoreError.code);
              console.error(`Login: Error message:`, firestoreError.message);

              // Check if it's an offline error
              const isOfflineError =
                firestoreError.code === "unavailable" ||
                firestoreError.message?.includes("offline") ||
                firestoreError.message?.includes("network") ||
                firestoreError.code === "failed-precondition";

              if (isOfflineError) {
                console.error(
                  "Login: ❌ Firestore is OFFLINE! Please check your internet connection."
                );
                // Try to enable network for next attempt
                if (attempt < 3) {
                  console.log(
                    `Login: Attempting to enable network and retry...`
                  );
                  try {
                    await enableNetwork(db);
                    console.log("Login: Network enabled, retrying...");
                  } catch (networkError) {
                    console.error(
                      "Login: Could not enable network:",
                      networkError
                    );
                  }
                  await new Promise((resolve) => setTimeout(resolve, 3000));
                  continue; // Try again
                }
              } else if (attempt < 3) {
                console.log(`Login: Retrying after error...`);
                // Wait a bit before retrying
                await new Promise((resolve) => setTimeout(resolve, 1000));
                continue; // Try again
              }
            }
          }

          if (!firestoreSuccess) {
            console.error(
              "Login: ❌ Failed to load user data from Firestore after 3 attempts"
            );
            console.error("Login: User ID:", userId);
            console.error("Login: ⚠️ POSSIBLE CAUSES:");
            console.error(
              "  1. Firestore is offline (check internet connection)"
            );
            console.error("  2. Firestore security rules preventing read");
            console.error("  3. Firestore network timeout");
            console.error("Login: 💡 SOLUTION:");
            console.error("  - Check your internet connection");
            console.error(
              "  - Check Firestore security rules in Firebase Console"
            );
            console.error(
              "  - User may need to use fixUserRole() to set correct role"
            );
          }

          // Fallback: Check persisted data only if Firestore failed or returned no data
          // BUT: Don't trust persisted data if it's RECEPTIONIST (might be wrong)
          let persistedUserData = null;
          if (!userData) {
            try {
              const persistedState = localStorage.getItem("auth-storage");
              if (persistedState) {
                const parsed = JSON.parse(persistedState);
                // Only use persisted data if:
                // 1. It's for the same user ID
                // 2. It has a valid role
                // 3. The role is NOT RECEPTIONIST (because that might be a default/wrong value)
                if (
                  parsed.state?.user &&
                  parsed.state.user.id === userId &&
                  parsed.state.user.role &&
                  parsed.state.user.role !== USER_ROLES.RECEPTIONIST
                ) {
                  persistedUserData = parsed.state.user;
                  console.log(
                    "Login: Using persisted user data as fallback (not RECEPTIONIST):",
                    persistedUserData
                  );
                } else if (
                  parsed.state?.user &&
                  parsed.state.user.id === userId &&
                  parsed.state.user.role === USER_ROLES.RECEPTIONIST
                ) {
                  console.warn(
                    "Login: Persisted data has RECEPTIONIST role, but Firestore data not available."
                  );
                  console.warn(
                    "Login: Not using persisted data because it might be wrong. User may need to re-register or Firestore may be slow."
                  );
                }
              }
            } catch (e) {
              console.error("Login: Error reading persisted state:", e);
            }
          }

          // Build user object with priority: Firestore > Persisted (if not RECEPTIONIST) > Firebase Auth > Default
          // CRITICAL: Firestore is always the source of truth
          const user = {
            id: userId,
            name:
              userData?.name ||
              persistedUserData?.name ||
              userCredential.user.displayName ||
              "Kullanıcı",
            email: userCredential.user.email,
            role:
              userData?.role || // Firestore is always the source of truth
              persistedUserData?.role ||
              USER_ROLES.RECEPTIONIST, // Only use default as last resort
          };

          // IMPORTANT: Log the final user data for debugging
          if (userData) {
            console.log(
              "Login: ✅ Successfully loaded user data from Firestore:",
              {
                role: userData.role,
                name: userData.name,
                email: userData.email,
              }
            );
          } else if (persistedUserData) {
            console.warn(
              "Login: ⚠️ Using persisted user data (Firestore unavailable):",
              {
                role: persistedUserData.role,
                name: persistedUserData.name,
              }
            );
          } else {
            console.error(
              "Login: ❌ Could not load user data from Firestore or persisted storage"
            );
            console.error(
              "Login: Using default RECEPTIONIST role. This is likely WRONG for admin users!"
            );
            console.error("Login: User ID:", userId);
            console.error(
              "Login: Please check Firestore to verify the user's role."
            );
          }

          console.log("Login: Final user object:", user);

          // Update state with the user data
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });

          // onAuthStateChanged listener will also run and may update the state
          // but we've already set it here, so it should be quick

          return {
            success: true,
            user,
          };
        } catch (error) {
          console.error("Login error:", error);
          let errorMessage = "Email veya şifre hatalı";

          if (error.code === "auth/user-not-found") {
            errorMessage = "Kullanıcı bulunamadı";
          } else if (error.code === "auth/wrong-password") {
            errorMessage = "Şifre hatalı";
          } else if (error.code === "auth/invalid-email") {
            errorMessage = "Geçersiz email adresi";
          } else if (error.code === "auth/too-many-requests") {
            errorMessage =
              "Çok fazla başarısız deneme. Lütfen daha sonra tekrar deneyin";
          }

          return {
            success: false,
            error: errorMessage,
          };
        }
      },

      logout: async () => {
        try {
          await signOut(auth);
          set({
            user: null,
            isAuthenticated: false,
          });
        } catch (error) {
          console.error("Logout error:", error);
        }
      },

      updateUser: async (userData) => {
        try {
          const currentUser = get().user;
          if (!currentUser) return;

          // Update in Firestore
          await setDoc(
            doc(db, "users", currentUser.id),
            {
              ...userData,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );

          // Update local state
          set((state) => ({
            user: { ...state.user, ...userData },
          }));
        } catch (error) {
          console.error("Update user error:", error);
        }
      },

      // Utility function to test Firestore connection and Security Rules
      // This can be called from browser console: window.authStore.testFirestoreConnection()
      testFirestoreConnection: async () => {
        try {
          console.log(
            "testFirestoreConnection: Testing Firestore connection..."
          );
          console.log(
            "testFirestoreConnection: This will test write permissions to 'users' collection"
          );

          const currentUser = get().user;
          if (!currentUser) {
            console.error("testFirestoreConnection: ❌ No user logged in");
            console.error("testFirestoreConnection: Please log in first");
            return {
              success: false,
              error: "No user logged in",
            };
          }

          console.log("testFirestoreConnection: Current user:", currentUser.id);

          // Try to enable network
          try {
            await enableNetwork(db);
            console.log("testFirestoreConnection: ✅ Network enabled");
          } catch (networkError) {
            console.error(
              "testFirestoreConnection: ❌ Could not enable network:",
              networkError
            );
            return {
              success: false,
              error: "Could not enable network",
              details: networkError.message,
            };
          }

          // Test 1: Try to write to users collection (this tests Security Rules)
          console.log(
            "testFirestoreConnection: Test 1 - Writing to users collection..."
          );
          console.log(
            "testFirestoreConnection: This tests if Security Rules allow write"
          );

          try {
            const writeStartTime = Date.now();
            const testUserId = currentUser.id;
            const testData = {
              name: "Test User",
              email: "test@example.com",
              role: "admin",
              testTimestamp: new Date().toISOString(),
            };

            // Try to write with timeout
            const writePromise = setDoc(
              doc(db, "users", testUserId),
              testData,
              { merge: true }
            );

            const timeoutPromise = new Promise((_, reject) => {
              setTimeout(() => {
                reject(new Error("WRITE_TIMEOUT"));
              }, 20000); // 20 second timeout
            });

            await Promise.race([writePromise, timeoutPromise]);
            const writeDuration = Date.now() - writeStartTime;
            console.log(
              `testFirestoreConnection: ✅ Write successful (${writeDuration}ms)`
            );
            console.log(
              "testFirestoreConnection: ✅ Security Rules allow write to users collection"
            );

            // Test 2: Try to read it back
            console.log(
              "testFirestoreConnection: Test 2 - Reading from users collection..."
            );
            const readStartTime = Date.now();
            const testDoc = await Promise.race([
              getDoc(doc(db, "users", testUserId)),
              new Promise((_, reject) =>
                setTimeout(() => reject(new Error("READ_TIMEOUT")), 10000)
              ),
            ]);
            const readDuration = Date.now() - readStartTime;

            if (testDoc.exists()) {
              console.log(
                `testFirestoreConnection: ✅ Read successful (${readDuration}ms)`
              );
              console.log(
                "testFirestoreConnection: ✅ Security Rules allow read from users collection"
              );
              console.log("testFirestoreConnection: Data:", testDoc.data());

              return {
                success: true,
                writeTime: writeDuration,
                readTime: readDuration,
                message: "Firestore connection is working",
              };
            } else {
              console.error(
                "testFirestoreConnection: ❌ Document not found after write"
              );
              return {
                success: false,
                error: "Test document not found after write",
              };
            }
          } catch (writeError) {
            console.error(
              "testFirestoreConnection: ❌ Write error:",
              writeError
            );
            console.error(
              "testFirestoreConnection: Error code:",
              writeError.code
            );
            console.error(
              "testFirestoreConnection: Error message:",
              writeError.message
            );

            return {
              success: false,
              error: writeError.message,
              errorCode: writeError.code,
              details:
                "Firestore write failed - check security rules and internet connection",
            };
          }
        } catch (error) {
          console.error("testFirestoreConnection: ❌ Error:", error);
          return {
            success: false,
            error: error.message,
          };
        }
      },

      // Utility function to check Firestore connection and user data
      // This can be called from browser console: window.authStore.checkFirestore()
      checkFirestore: async () => {
        try {
          const currentUser = get().user;
          if (!currentUser) {
            console.error("checkFirestore: No user logged in");
            return { success: false, error: "No user logged in" };
          }

          console.log("checkFirestore: Testing Firestore connection...");
          console.log("checkFirestore: User ID:", currentUser.id);

          // Try to read from Firestore with a long timeout
          const startTime = Date.now();
          try {
            const userDoc = await Promise.race([
              getDoc(doc(db, "users", currentUser.id)),
              new Promise((resolve) => setTimeout(() => resolve(null), 10000)), // 10 second timeout
            ]);

            const duration = Date.now() - startTime;
            console.log(
              `checkFirestore: Firestore response time: ${duration}ms`
            );

            if (userDoc && userDoc.exists()) {
              const userData = userDoc.data();
              console.log(
                "checkFirestore: ✅ User data from Firestore:",
                userData
              );
              console.log(
                "checkFirestore: Current role in Firestore:",
                userData.role
              );
              console.log(
                "checkFirestore: Current role in app state:",
                currentUser.role
              );

              return {
                success: true,
                firestoreData: userData,
                appState: currentUser,
                responseTime: duration,
              };
            } else {
              console.error(
                "checkFirestore: ❌ User document not found in Firestore"
              );
              return {
                success: false,
                error: "User document not found",
                responseTime: duration,
              };
            }
          } catch (firestoreError) {
            const duration = Date.now() - startTime;
            console.error(
              "checkFirestore: ❌ Firestore error:",
              firestoreError
            );
            console.error("checkFirestore: Error code:", firestoreError.code);
            console.error(
              "checkFirestore: Error message:",
              firestoreError.message
            );
            return {
              success: false,
              error: firestoreError.message,
              errorCode: firestoreError.code,
              responseTime: duration,
            };
          }
        } catch (error) {
          console.error("checkFirestore: ❌ Error:", error);
          return { success: false, error: error.message };
        }
      },

      // Utility function to fix user role in Firestore
      // This can be called from browser console: window.authStore.fixUserRole('admin')
      fixUserRole: async (role) => {
        try {
          const currentUser = get().user;
          if (!currentUser) {
            console.error("fixUserRole: No user logged in");
            return { success: false, error: "No user logged in" };
          }

          console.log(
            `fixUserRole: Updating role to "${role}" for user:`,
            currentUser.id
          );

          // First, check current role in Firestore
          console.log("fixUserRole: Checking current role in Firestore...");
          try {
            const currentDoc = await Promise.race([
              getDoc(doc(db, "users", currentUser.id)),
              new Promise((resolve) => setTimeout(() => resolve(null), 10000)), // 10 second timeout
            ]);

            if (currentDoc && currentDoc.exists()) {
              const currentData = currentDoc.data();
              console.log(
                "fixUserRole: Current role in Firestore:",
                currentData.role
              );
            } else {
              console.warn(
                "fixUserRole: Could not read current role from Firestore"
              );
            }
          } catch (checkError) {
            console.warn(
              "fixUserRole: Error checking current role:",
              checkError
            );
          }

          // Update in Firestore with longer timeout
          console.log("fixUserRole: Updating role in Firestore...");
          const updateStartTime = Date.now();

          try {
            await Promise.race([
              setDoc(
                doc(db, "users", currentUser.id),
                {
                  role: role,
                  updatedAt: new Date().toISOString(),
                },
                { merge: true }
              ),
              new Promise((resolve, reject) =>
                setTimeout(() => reject(new Error("Update timeout")), 10000)
              ),
            ]);

            const updateDuration = Date.now() - updateStartTime;
            console.log(`fixUserRole: Update completed in ${updateDuration}ms`);

            // Verify the update with retry
            console.log("fixUserRole: Verifying update...");
            let verifyDoc = null;
            for (let attempt = 1; attempt <= 3; attempt++) {
              try {
                verifyDoc = await Promise.race([
                  getDoc(doc(db, "users", currentUser.id)),
                  new Promise((resolve) =>
                    setTimeout(() => resolve(null), 5000)
                  ),
                ]);

                if (verifyDoc && verifyDoc.exists()) {
                  break;
                } else if (attempt < 3) {
                  console.log(
                    `fixUserRole: Verification attempt ${attempt} failed, retrying...`
                  );
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                }
              } catch (verifyError) {
                console.warn(
                  `fixUserRole: Verification attempt ${attempt} error:`,
                  verifyError
                );
                if (attempt < 3) {
                  await new Promise((resolve) => setTimeout(resolve, 1000));
                }
              }
            }

            if (verifyDoc && verifyDoc.exists()) {
              const updatedData = verifyDoc.data();
              console.log(
                "fixUserRole: ✅ Role updated successfully:",
                updatedData
              );

              // Update local state
              set((state) => ({
                user: { ...state.user, role: role },
              }));

              console.log("fixUserRole: ✅ Local state updated");
              console.log(
                "fixUserRole: Please refresh the page to see the changes"
              );

              return { success: true, role: updatedData.role };
            } else {
              console.error(
                "fixUserRole: ❌ Could not verify update - Firestore may be slow or unavailable"
              );
              console.error(
                "fixUserRole: Try checking Firestore manually in Firebase Console"
              );
              return {
                success: false,
                error: "Could not verify update",
              };
            }
          } catch (updateError) {
            console.error("fixUserRole: ❌ Error updating role:", updateError);
            console.error("fixUserRole: Error code:", updateError.code);
            console.error("fixUserRole: Error message:", updateError.message);

            if (updateError.message === "Update timeout") {
              console.error(
                "fixUserRole: Firestore is very slow. Update may have succeeded but verification failed."
              );
              console.error(
                "fixUserRole: Please check Firestore manually in Firebase Console"
              );
            }

            return { success: false, error: updateError.message };
          }
        } catch (error) {
          console.error("fixUserRole: ❌ Unexpected error:", error);
          return { success: false, error: error.message };
        }
      },

      hasRole: (role) => {
        const state = get();
        return (
          state.user?.role === role || state.user?.role === USER_ROLES.ADMIN
        );
      },

      hasAnyRole: (roles) => {
        const state = get();
        return (
          roles.includes(state.user?.role) ||
          state.user?.role === USER_ROLES.ADMIN
        );
      },

      getRoleLabel: () => {
        const state = get();
        const roleLabels = {
          [USER_ROLES.ADMIN]: "Yönetici",
          [USER_ROLES.DENTIST]: "Diş Hekimi",
          [USER_ROLES.RECEPTIONIST]: "Resepsiyonist",
          [USER_ROLES.ASSISTANT]: "Asistan",
        };
        return roleLabels[state.user?.role] || "Kullanıcı";
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        // Don't persist isLoading - always start with false and let initAuth handle it
      }),
      // On rehydrate, immediately set isLoading to false if we have cached user
      // This makes the app render instantly on page refresh
      onRehydrateStorage: () => (state) => {
        if (state?.user && state?.isAuthenticated) {
          // We have cached auth state, show it immediately
          // Firebase auth state will update in the background if needed
          state.isLoading = false;
        } else {
          // No cached state, but still don't show loader for too long
          // initAuth will set a timeout to hide loader after 300ms
          state.isLoading = true;
        }
      },
    }
  )
);

export default useAuthStore;
