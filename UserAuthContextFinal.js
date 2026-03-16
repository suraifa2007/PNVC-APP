// context/UserAuthContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
} from 'firebase/auth';
import { ref, get, set } from 'firebase/database'; 
import { auth, realtimeDB } from '../firebase';

const UserAuthContext = createContext();

export function UserAuthContextProvider({ children }) {
    const [user, setUser] = useState();
    const [userData, setUserData] = useState();
    const [loading, setLoading] = useState(true);

  // Create user profile in Realtime Database
  async function createUserProfile(userId, email, displayName = null) {
    try {
      const userProfile = {
        email: email,
        displayName: displayName || email.split('@')[0],
        role: 'user', // Default role is 'user'
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        permissions: ['vote', 'edit_profile', 'view_results', 'view_system_info']
      };

      await set(ref(realtimeDB, `users/${userId}`), userProfile);
      console.log('✅ User profile created in Realtime Database:', userProfile);
      return userProfile;
    } catch (error) {
      console.error('❌ Error creating user profile:', error);
      throw error;
    }
  }

  // Fetch user data from Realtime Database
  async function fetchUserData(userId) {
    try {
      const userRef = ref(realtimeDB, `users/${userId}`);
      const snapshot = await get(userRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        console.log('✅ User data fetched from Realtime Database:', data);
        return data;
      } else {
        console.log('❌ No user data found in Realtime Database');
        return null;
      }
    } catch (error) {
      console.error('❌ Error fetching user data:', error);
      return null;
    }
  }

  // Check if current user is admin
  function isAdmin() {
    return userData?.role === 'admin';
  }

  // Check if current user is regular user
  function isUser() {
    return userData?.role === 'user';
  }

  // Login function
  async function login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('✅ User logged in successfully:', userCredential.user.uid);
      return userCredential;
    } catch (error) {
      console.error('❌ Login error:', error);
      throw error;
    }
  }

  // Sign up function
  async function signUp(email, password) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user profile in Realtime Database
      await createUserProfile(user.uid, user.email);
      
      console.log('✅ User signed up and profile created:', user.uid);
      return userCredential;
    } catch (error) {
      console.error('❌ Sign up error:', error);
      throw error;
    }
  }

  // Logout function
  async function logOut() {
    try {
      await signOut(auth);
      setUserData(null);
      console.log('✅ User logged out successfully');
    } catch (error) {
      console.error('❌ Logout error:', error);
      throw error;
    }
  }

  // Update user role (for admin use)
  async function updateUserRole(userId, role) {
    try {
      const userRef = ref(realtimeDB, `users/${userId}`);
      const snapshot = await get(userRef);
      
      if (snapshot.exists()) {
        const userData = snapshot.val();
        const updatedData = {
          ...userData,
          role: role,
          lastUpdated: new Date().toISOString()
        };
        
        // Set permissions based on role
        if (role === 'admin') {
          updatedData.permissions = [
            'view_all_users',
            'edit_all_user_data',
            'create_edit_delete_polls',
            'view_all_voting_results',
            'manage_system_data',
            'manage_voting_polls',
            'edit_delete_polls'
          ];
          updatedData.isSystemAdmin = true;
        } else {
          updatedData.permissions = [
            'vote',
            'edit_profile',
            'view_results',
            'view_system_info'
          ];
          updatedData.isSystemAdmin = false;
        }
        
        await set(ref(realtimeDB, `users/${userId}`), updatedData);
        console.log(`✅ User role updated to ${role}:`, updatedData);
        
        // Update local state if it's current user
        if (user && user.uid === userId) {
          setUserData(updatedData);
        }
        
        return updatedData;
      } else {
        throw new Error('User not found in database');
      }
    } catch (error) {
      console.error('❌ Error updating user role:', error);
      throw error;
    }
  }

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      
      if (authUser) {
        // Fetch user data from Realtime Database
        const data = await fetchUserData(authUser.uid);
        setUserData(data);
      } else {
        setUserData(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    user,
    userData,
    loading,
    login,
    signUp,
    logOut,
    createUserProfile,
    fetchUserData,
    isAdmin,
    isUser,
    updateUserRole
  };

  return (
    <UserAuthContext.Provider value={value}>
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const context = useContext(UserAuthContext);
  if (context === undefined) {
    throw new Error('useUserAuth must be used within a UserAuthContextProvider');
  }
  return context;
}
