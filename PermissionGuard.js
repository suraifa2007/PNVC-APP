// components/PermissionGuard.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { usePermissions } from '../context/PermissionsContext';

const PermissionGuard = ({ 
  children, 
  permission, 
  feature, 
  fallback = null, 
  showMessage = true,
  customMessage = null 
}) => {
  const { canAccessFeature, hasPermission } = usePermissions();

  const hasAccess = permission ? hasPermission(permission) : canAccessFeature(feature);

  if (hasAccess) {
    return children;
  }

  if (showMessage) {
    return (
      <View style={styles.accessDeniedContainer}>
        <View style={styles.accessDeniedBox}>
          <Text style={styles.accessDeniedTitle}>🚫 Access Denied</Text>
          <Text style={styles.accessDeniedMessage}>
            {customMessage || 'You do not have permission to access this feature.'}
          </Text>
          <Text style={styles.permissionInfo}>
            This feature requires elevated privileges. Please contact your administrator if you believe this is an error.
          </Text>
        </View>
      </View>
    );
  }

  return fallback || null;
};

const styles = StyleSheet.create({
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa'
  },
  accessDeniedBox: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#dc3545',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 10,
    textAlign: 'center'
  },
  accessDeniedMessage: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 22
  },
  permissionInfo: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20
  }
});

export default PermissionGuard;
