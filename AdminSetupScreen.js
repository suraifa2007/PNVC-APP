// screens/AdminSetupScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import AdminSetup from '../scripts/AdminSetup';

const AdminSetupScreen = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runAdminSetup = async () => {
    setLoading(true);
    setLogs([]);
    addLog('Starting admin setup process...');
    
    try {
      const result = await AdminSetup();
      
      if (result.success) {
        addLog('✅ ' + result.message);
        addLog('Admin Email: admin@gmail.com');
        addLog('Admin Password: Admin7890');
        addLog('Setup completed successfully!');
        
        Alert.alert(
          'Setup Complete',
          'Admin account created successfully!\n\nEmail: admin@gmail.com\nPassword: Admin7890\n\nYou can now use these credentials to login to the admin dashboard.',
          [{ text: 'OK', style: 'default' }]
        );
      } else {
        addLog('❌ ' + result.error);
        Alert.alert('Setup Failed', result.error);
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Setup Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Account Setup</Text>
      <Text style={styles.subtitle}>
        This will remove all existing admin data and create a new admin account.
      </Text>
      
      <View style={styles.credentialsBox}>
        <Text style={styles.credentialsTitle}>New Admin Credentials:</Text>
        <Text style={styles.credentials}>Email: admin@gmail.com</Text>
        <Text style={styles.credentials}>Password: Admin7890</Text>
        <Text style={styles.credentials}>Role: admin</Text>
      </View>

      <TouchableOpacity 
        style={[styles.setupButton, loading && styles.disabledButton]} 
        onPress={runAdminSetup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <Text style={styles.setupButtonText}>Run Admin Setup</Text>
        )}
      </TouchableOpacity>

      {logs.length > 0 && (
        <View style={styles.logContainer}>
          <Text style={styles.logTitle}>Setup Logs:</Text>
          <ScrollView style={styles.logScroll}>
            {logs.map((log, index) => (
              <Text key={index} style={styles.logText}>{log}</Text>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.warningBox}>
        <Text style={styles.warningTitle}>⚠️ Warning</Text>
        <Text style={styles.warningText}>
          This action will permanently delete all existing admin accounts and related data. 
          Make sure you want to proceed before running the setup.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f9fa'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333'
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    lineHeight: 22
  },
  credentialsBox: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3'
  },
  credentialsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976d2'
  },
  credentials: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4
  },
  setupButton: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20
  },
  disabledButton: {
    backgroundColor: '#ccc'
  },
  setupButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  logContainer: {
    flex: 1,
    backgroundColor: '#000',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20
  },
  logTitle: {
    color: '#0f0',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10
  },
  logScroll: {
    flex: 1
  },
  logText: {
    color: '#0f0',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 2
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107'
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#856404'
  },
  warningText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20
  }
});

export default AdminSetupScreen;
