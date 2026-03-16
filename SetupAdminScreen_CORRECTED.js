import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import SetupAdminRTDB from '../scripts/SetupAdminRTDB';

const SetupAdminScreen = ({ navigation }) => {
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
      const result = await SetupAdminRTDB();
      
      if (result.success) {
        addLog('✅ ' + result.message);
        addLog('Admin Email: admin@gmail.com');
        addLog('Admin Password: Admin7890');
        addLog('Setup completed successfully!');
        
        Alert.alert(
          'Setup Complete',
          'Admin account created successfully!\n\nEmail: admin@gmail.com\nPassword: Admin7890\n\nYou can now use these credentials to login to the admin dashboard.',
          [{ text: 'OK' }]
        );
      } else {
        addLog('❌ ' + result.message);
        Alert.alert('Setup Failed', result.message);
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Setup Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Setup Admin</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🔐 Setup Admin Account</Text>
          <Text style={styles.infoText}>
            This will create the initial administrator account for the voting system:
          </Text>
          <View style={styles.credentialsBox}>
            <Text style={styles.credentialsLabel}>Email: admin@gmail.com</Text>
            <Text style={styles.credentialsLabel}>Password: Admin7890</Text>
          </View>
          <Text style={styles.infoText}>
            The admin account will have full access to:
          </Text>
          <View style={styles.permissionsList}>
            <Text style={styles.permissionText}>• Create and manage polls</Text>
            <Text style={styles.permissionText}>• Manage user accounts</Text>
            <Text style={styles.permissionText}>• View voting statistics</Text>
            <Text style={styles.permissionText}>• System administration</Text>
          </View>
          <Text style={styles.warningText}>
            ⚠️ Make sure to change the default password after first login.
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.setupButton, loading && styles.disabledButton]} 
          onPress={runAdminSetup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Text style={styles.setupButtonText}>🔐 Setup Admin Account</Text>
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

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ After Setup</Text>
          <Text style={styles.infoText}>
            Once the setup is complete:
          </Text>
          <View style={styles.stepsList}>
            <Text style={styles.stepText}>1. Go to the login screen</Text>
            <Text style={styles.stepText}>2. Switch to "Admin Login" mode</Text>
            <Text style={styles.stepText}>3. Enter admin@gmail.com and Admin7890</Text>
            <Text style={styles.stepText}>4. Access the admin dashboard</Text>
          </View>
          <Text style={styles.infoText}>
            You can then create polls, manage users, and configure the voting system.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  backText: {
    color: '#fff',
    fontSize: 16,
  },
  placeholder: {
    width: 50,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  infoBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 15,
  },
  credentialsBox: {
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  credentialsLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
    fontFamily: 'monospace',
  },
  permissionsList: {
    backgroundColor: '#e8f5e9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  permissionText: {
    fontSize: 14,
    color: '#2e7d32',
    marginBottom: 5,
  },
  stepsList: {
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    padding: 15,
    marginVertical: 15,
  },
  stepText: {
    fontSize: 14,
    color: '#f57c00',
    marginBottom: 5,
  },
  warningText: {
    fontSize: 12,
    color: '#ff9800',
    fontStyle: 'italic',
  },
  setupButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  setupButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  logContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  logTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  logScroll: {
    maxHeight: 200,
  },
  logText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
    marginBottom: 5,
  },
  backButton: {
    padding: 5,
  },
});

export default SetupAdminScreen;
