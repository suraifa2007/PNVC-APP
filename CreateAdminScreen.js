// screens/CreateAdminScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import createAdminAccount from '../scripts/CreateAdminAccount';

const CreateAdminScreen = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const createAdmin = async () => {
    setLoading(true);
    setLogs([]);
    addLog('Starting admin account creation...');
    
    try {
      const result = await createAdminAccount();
      
      if (result.success) {
        addLog('✅ Admin account created successfully!');
        addLog(`User ID: ${result.user.uid}`);
        addLog('Email: admin@gmail.com');
        addLog('Password: Admin7890');
        addLog('Role: admin');
        
        Alert.alert(
          'Admin Account Created',
          'Admin account has been created successfully!\n\nEmail: admin@gmail.com\nPassword: Admin7890\n\nYou can now login with these credentials.',
          [{ text: 'OK', style: 'default' }]
        );
      } else {
        addLog('❌ ' + result.error);
        if (result.error === 'Admin account already exists') {
          Alert.alert(
            'Account Exists',
            'Admin account already exists. Try logging in with:\n\nEmail: admin@gmail.com\nPassword: Admin7890',
            [{ text: 'OK', style: 'default' }]
          );
        } else {
          Alert.alert('Creation Failed', result.error);
        }
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Creation Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Admin Account</Text>
      <Text style={styles.subtitle}>
        This will create a new admin account with the following credentials:
      </Text>
      
      <View style={styles.credentialsBox}>
        <Text style={styles.credentialsTitle}>Admin Credentials:</Text>
        <Text style={styles.credentials}>Email: admin@gmail.com</Text>
        <Text style={styles.credentials}>Password: Admin7890</Text>
        <Text style={styles.credentials}>Role: admin</Text>
      </View>

      <TouchableOpacity 
        style={[styles.createButton, loading && styles.disabledButton]} 
        onPress={createAdmin}
        disabled={loading}
      >
        {loading ? (
         <ActivityIndicator size="large" color="#fff" />

        ) : (
          <Text style={styles.createButtonText}>Create Admin Account</Text>
        )}
      </TouchableOpacity>

      {logs.length > 0 && (
        <View style={styles.logContainer}>
          <Text style={styles.logTitle}>Creation Logs:</Text>
          <ScrollView style={styles.logScroll}>
            {logs.map((log, index) => (
              <Text key={index} style={styles.logText}>{log}</Text>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>ℹ️ Information</Text>
        <Text style={styles.infoText}>
          After creating the admin account, you can login using the regular login screen.
          Switch to "Admin Login" mode and enter the credentials above.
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
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50'
  },
  credentialsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#2e7d32'
  },
  credentials: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4
  },
  createButton: {
    backgroundColor: '#4caf50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20
  },
  disabledButton: {
    backgroundColor: '#ccc'
  },
  createButtonText: {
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
  infoBox: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3'
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976d2'
  },
  infoText: {
    fontSize: 14,
    color: '#1976d2',
    lineHeight: 20
  }
});

export default CreateAdminScreen;
