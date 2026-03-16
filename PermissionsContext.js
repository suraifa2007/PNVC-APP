// context/PermissionsContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUserAuth } from './UserAuthContext';

const PermissionsContext = createContext();

export function PermissionsProvider({ children }) {
  const { userData, user } = useUserAuth();
  const [permissions, setPermissions] = useState({
    canVote: false,
    canEditProfile: false,
    canViewStats: false,
    canManageUsers: false,
    canManageSystem: false,
    canAccessAdminPanel: false,
    canDeleteData: false,
    canSendNotifications: false
  });

  useEffect(() => {
    if (userData) {
      const userRole = userData.role || 'user';
      
      if (userRole === 'admin') {
        // Admin permissions - full access
        setPermissions({
          canVote: true,
          canEditProfile: true,
          canViewStats: true,
          canManageUsers: true,
          canManageSystem: true,
          canAccessAdminPanel: true,
          canDeleteData: true,
          canSendNotifications: true
        });
      } else if (userRole === 'user') {
        // User permissions - limited access
        setPermissions({
          canVote: true,
          canEditProfile: true,
          canViewStats: false,
          canManageUsers: false,
          canManageSystem: false,
          canAccessAdminPanel: false,
          canDeleteData: false,
          canSendNotifications: false
        });
      } else {
        // Default/unknown permissions - minimal access
        setPermissions({
          canVote: true,
          canEditProfile: false,
          canViewStats: false,
          canManageUsers: false,
          canManageSystem: false,
          canAccessAdminPanel: false,
          canDeleteData: false,
          canSendNotifications: false
        });
      }
    } else {
      // Not logged in - no permissions
      setPermissions({
        canVote: false,
        canEditProfile: false,
        canViewStats: false,
        canManageUsers: false,
        canManageSystem: false,
        canAccessAdminPanel: false,
        canDeleteData: false,
        canSendNotifications: false
      });
    }
  }, [userData]);

  const hasPermission = (permission) => {
    return permissions[permission] || false;
  };

  const isAdmin = () => {
    return userData?.role === 'admin';
  };

  const isUser = () => {
    return userData?.role === 'user';
  };

  const canAccessFeature = (feature) => {
    switch (feature) {
      case 'voting':
        return hasPermission('canVote');
      case 'profile':
        return hasPermission('canEditProfile');
      case 'statistics':
        return hasPermission('canViewStats');
      case 'userManagement':
        return hasPermission('canManageUsers');
      case 'systemSettings':
        return hasPermission('canManageSystem');
      case 'adminPanel':
        return hasPermission('canAccessAdminPanel');
      case 'dataDeletion':
        return hasPermission('canDeleteData');
      case 'notifications':
        return hasPermission('canSendNotifications');
      default:
        return false;
    }
  };

  return (
    <PermissionsContext.Provider value={{
      permissions,
      hasPermission,
      isAdmin,
      isUser,
      canAccessFeature
    }}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}
