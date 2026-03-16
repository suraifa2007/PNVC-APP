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
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchUserData(userId) {
    try {
      const userRef = ref(realtimeDB, `users/${userId}`);
      const snapshot = await get(userRef);

      if (snapshot.exists()) {
        return snapshot.val();
      }
      return null;
    } catch (error) {
      console.error('Error fetching user data:', error);
      setError(error);
      return null;
    }
  }

  async function login(email, password) {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Login error:', error);
      setError(error);
      throw error;
    }
  }

  async function signUp(email, password) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const profile = {
        email: user.email,
        role: "user",
        displayName: user.email.split("@")[0],
        createdAt: new Date().toISOString()
      };

      await set(ref(realtimeDB, `users/${user.uid}`), profile);

      return userCredential;
    } catch (error) {
      console.error('Signup error:', error);
      setError(error);
      throw error;
    }
  }

  async function logOut() {
    try {
      await signOut(auth);
      setUserData(null);
    } catch (error) {
      console.error('Logout error:', error);
      setError(error);
      throw error;
    }
  }

  async function updateUserRole(userId, role) {
    try {
      const userRef = ref(realtimeDB, `users/${userId}`);
      const snapshot = await get(userRef);
      
      if (snapshot.exists()) {
        const currentData = snapshot.val();
        await set(userRef, {
          ...currentData,
          role: role
        });
        
        // Update local state if it's the current user
        if (user && user.uid === userId) {
          setUserData({
            ...currentData,
            role: role
          });
        }
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      setError(error);
      throw error;
    }
  }

  function isAdmin() {
    return userData?.role === 'admin';
  }

  function isUser() {
    return userData?.role === 'user';
  }

  function getRoleDisplayName() {
    if (userData?.role === 'admin') {
      return 'ผู้ดูแลระบบ';
    }
    return 'ผู้ใช้งานระบบ';
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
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
    error,
    login,
    signUp,
    logOut,
    updateUserRole,
    isAdmin,
    isUser,
    getRoleDisplayName,
    fetchUserData,
  };

  return (
    <UserAuthContext.Provider value={value}>
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const context = useContext(UserAuthContext);
  if (!context) {
    throw new Error('useUserAuth must be used within a UserAuthContextProvider');
  }
  return context;
}
