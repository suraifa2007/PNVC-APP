import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import QuickAdminReset from '../scripts/QuickAdminReset';

const QuickResetScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [autoRun, setAutoRun] = useState(true);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    if (autoRun) {
      setAutoRun(false);
      setTimeout(() => {
        executeReset();
      }, 1000);
    }
  }, [autoRun]);

  const executeReset = async () => {
    setLoading(true);
    setLogs([]);
    addLog('🔄 Starting admin system reset...');
    
    try {
      const result = await QuickAdminReset();
      
      if (result.success) {
        addLog('✅ ' + result.message);
        addLog(`🆔 User ID: ${result.user.uid}`);
        addLog('📧 Email: admin@gmail.com');
        addLog('🔑 Password: Admin7890');
        addLog('👑 Role: admin');
        addLog('📍 Stored in: Firebase Auth + Firestore + RTDB');
        addLog('🎉 Reset completed successfully!');
        
        Alert.alert(
          '✅ Admin Reset Complete',
          'Admin system has been completely reset!\n\nNew Admin Credentials:\nEmail: admin@gmail.com\nPassword: Admin7890',
          [
            { text: 'Test Login', onPress: () => navigation.replace('Login') },
            { text: 'OK', style: 'default' }
          ]
        );
      } else {
        addLog('❌ ' + result.error);
        Alert.alert('❌ Reset Failed', result.error);
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('❌ Reset Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔄 Admin System Reset</Text>
      <Text style={styles.subtitle}>
        Automatically resetting admin authentication system...
      </Text>
      
      {/* ส่วน Status Box ที่เพิ่ม Spinner เล็กๆ เข้าไป */}
      <View style={[styles.statusBox, loading && styles.statusBoxActive]}>
        {loading && <ActivityIndicator size="small" color="#2e7d32" style={{ marginRight: 10 }} />}
        <Text style={styles.statusText}>
          {loading ? 'Resetting System...' : '⏳ Ready to reset'}
        </Text>
      </View>

      <View style={styles.credentialsBox}>
        <Text style={styles.credentialsTitle}>New Admin Credentials:</Text>
        <Text style={styles.credentials}>📧 Email: admin@gmail.com</Text>
        <Text style={styles.credentials}>🔑 Password: Admin7890</Text>
        <Text style={styles.credentials}>👑 Role: admin</Text>
      </View>

      <TouchableOpacity 
        style={[styles.resetButton, loading && styles.disabledButton]} 
        onPress={executeReset}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <Text style={styles.resetButtonText}>🔄 Reset Admin System</Text>
        )}
      </TouchableOpacity>

      {logs.length > 0 && (
        <View style={styles.logContainer}>
          <Text style={styles.logTitle}>📋 Reset Logs:</Text>
          <ScrollView style={styles.logScroll}>
            {logs.map((log, index) => (
              <Text key={index} style={styles.logText}>{log}</Text>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>ℹ️ Next Steps</Text>
        <Text style={styles.infoText}>
          1. Wait for completion{'\n'}
          2. Go to Login screen & Select "Admin"{'\n'}
          3. Use: admin@gmail.com / Admin7890
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 10, color: '#333' },
  subtitle: { fontSize: 16, textAlign: 'center', marginBottom: 20, color: '#666' },
  statusBox: { 
    flexDirection: 'row', 
    backgroundColor: '#e8f5e8', 
    padding: 15, 
    borderRadius: 8, 
    marginBottom: 20, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderLeftWidth: 4, 
    borderLeftColor: '#4caf50' 
  },
  statusBoxActive: { backgroundColor: '#c8e6c9' },
  statusText: { fontSize: 16, fontWeight: 'bold', color: '#2e7d32' },
  credentialsBox: { backgroundColor: '#e3f2fd', padding: 15, borderRadius: 8, marginBottom: 20, borderLeftWidth: 4, borderLeftColor: '#2196f3' },
  credentialsTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#1976d2' },
  credentials: { fontSize: 14, color: '#333', marginBottom: 4 },
  resetButton: { backgroundColor: '#dc3545', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20, height: 60, justifyContent: 'center' },
  disabledButton: { backgroundColor: '#6c757d' },
  resetButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  logContainer: { flex: 1, backgroundColor: '#000', padding: 15, borderRadius: 8, marginBottom: 20 },
  logTitle: { color: '#0f0', fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  logScroll: { flex: 1 },
  logText: { color: '#0f0', fontSize: 12, fontFamily: 'monospace', marginBottom: 2 },
  infoBox: { backgroundColor: '#fff3cd', padding: 15, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#ffc107' },
  infoTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 8, color: '#856404' },
  infoText: { fontSize: 14, color: '#856404', lineHeight: 20 }
});

export default QuickResetScreen;