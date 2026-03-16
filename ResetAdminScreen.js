import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView, SafeAreaView } from 'react-native';
import ResetAdminSystem from '../scripts/ResetAdminSystem';

const ResetAdminScreen = () => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runReset = async () => {
    setLoading(true);
    setLogs([]);
    addLog('🔄 Starting admin system reset...');
    
    try {
      const result = await ResetAdminSystem();
      
      if (result.success) {
        addLog('✅ ' + result.message);
        addLog(`🆔 User ID: ${result.user.uid}`);
        addLog('📧 Email: admin@gmail.com');
        addLog('🔑 Password: Admin7890');
        addLog('👑 Role: admin');
        addLog('📍 Stored in: Firebase Auth + Firestore + Realtime Database');
        addLog('🎉 Reset completed successfully!');
        
        Alert.alert(
          'Admin System Reset Complete',
          'The admin authentication system has been completely reset!\n\nNew Admin Credentials:\nEmail: admin@gmail.com\nPassword: Admin7890',
          [{ text: 'OK', style: 'default' }]
        );
      } else {
        addLog('❌ ' + result.error);
        Alert.alert('Reset Failed', result.error);
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Reset Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Reset Admin System</Text>
        <Text style={styles.subtitle}>
          This will completely reset the admin authentication system and create a fresh admin account.
        </Text>
        
        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Warning</Text>
          <Text style={styles.warningText}>
            This action will permanently delete all existing admin accounts and related data from:
            {'\n'}• Firebase Authentication
            {'\n'}• Firestore Database
            {'\n'}• Realtime Database
          </Text>
        </View>

        <View style={styles.credentialsBox}>
          <Text style={styles.credentialsTitle}>New Admin Credentials:</Text>
          <Text style={styles.credentials}>Email: admin@gmail.com</Text>
          <Text style={styles.credentials}>Password: Admin7890</Text>
          <Text style={styles.credentials}>Role: admin</Text>
        </View>

        {/* ปุ่ม Reset พร้อม ActivityIndicator */}
        <TouchableOpacity 
          style={[styles.resetButton, loading && styles.disabledButton]} 
          onPress={runReset}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Text style={styles.resetButtonText}>Reset Admin System Now</Text>
          )}
        </TouchableOpacity>

        {logs.length > 0 && (
          <View style={styles.logContainer}>
            <Text style={styles.logTitle}>Reset Logs:</Text>
            <View style={styles.logBox}>
              {logs.map((log, index) => (
                <Text key={index} style={styles.logText}>{log}</Text>
              ))}
            </View>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ After Reset</Text>
          <Text style={styles.infoText}>
            1. Stop this app (Ctrl+C){'\n'}
            2. Run your regular app: npm start{'\n'}
            3. Go to Login screen & Switch to "Admin Login"{'\n'}
            4. Enter the new admin credentials
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333'
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    lineHeight: 20
  },
  warningBox: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107'
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#856404'
  },
  warningText: {
    fontSize: 13,
    color: '#856404',
    lineHeight: 18
  },
  credentialsBox: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50'
  },
  credentialsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#2e7d32'
  },
  credentials: {
    fontSize: 14,
    color: '#333',
    marginBottom: 2
  },
  resetButton: {
    backgroundColor: '#dc3545',
    height: 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: '#a5a5a5'
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  logContainer: {
    backgroundColor: '#000',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    minHeight: 100,
  },
  logTitle: {
    color: '#0f0',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10
  },
  logBox: {
    flexDirection: 'column'
  },
  logText: {
    color: '#0f0',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 4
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
    fontSize: 13,
    color: '#1976d2',
    lineHeight: 18
  }
});

export default ResetAdminScreen;