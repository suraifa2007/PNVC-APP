// screens/QuickResetScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { ref, set, remove, get } from 'firebase/database';
import { realtimeDB } from '../firebase';

const QuickResetScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const quickReset = async () => {
    setLoading(true);
    setLogs([]);
    addLog('Starting quick reset process...');
    
    try {
      // 1. Reset admin user
      addLog('Resetting admin user...');
      const adminRef = ref(realtimeDB, 'users/admin_user_id'); // Replace with actual admin UID
      await set(adminRef, {
        email: 'admin@gmail.com',
        role: 'admin',
        displayName: 'System Administrator',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        permissions: [
          'admin_access',
          'create_polls',
          'manage_users',
          'view_statistics',
          'system_settings'
        ]
      });
      addLog('✅ Admin user reset completed');

      // 2. Clear all votes
      addLog('Clearing all votes...');
      const votesRef = ref(realtimeDB, 'votes');
      await set(votesRef, {});
      addLog('✅ All votes cleared');

      // 3. Clear all user votes
      addLog('Clearing user vote history...');
      const userVotesRef = ref(realtimeDB, 'user_votes');
      await set(userVotesRef, {});
      addLog('✅ User vote history cleared');

      // 4. Create sample poll
      addLog('Creating sample poll...');
      const samplePollRef = ref(realtimeDB, 'votes/sample_poll_1');
      await set(samplePollRef, {
        title: 'What is your favorite programming language?',
        description: 'Choose your preferred programming language',
        option1: 'JavaScript',
        option2: 'Python',
        option3: 'Java',
        count1: 0,
        count2: 0,
        count3: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'admin_user_id' // Replace with actual admin UID
      });
      addLog('✅ Sample poll created');

      Alert.alert(
        'Reset Complete',
        'System has been reset successfully!\n\nAdmin: admin@gmail.com\nPassword: Admin7890\n\nSample poll created for testing.',
        [{ text: 'OK' }]
      );

      addLog('✅ Quick reset completed successfully!');

    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Reset Error', errorMessage);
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
        <Text style={styles.headerTitle}>Quick Reset</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🔄 Quick Reset System</Text>
          <Text style={styles.infoText}>
            This will reset the voting system to a clean state:
          </Text>
          <View style={styles.resetSteps}>
            <Text style={styles.stepText}>• Reset admin account</Text>
            <Text style={styles.stepText}>• Clear all votes</Text>
            <Text style={styles.stepText}>• Clear user vote history</Text>
            <Text style={styles.stepText}>• Create sample poll</Text>
          </View>
          <Text style={styles.warningText}>
            ⚠️ This action cannot be undone. All existing data will be lost.
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.resetButton, loading && styles.disabledButton]} 
          onPress={quickReset}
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
            <Text style={styles.logTitle}>Reset Logs:</Text>
            <ScrollView style={styles.logScroll}>
              {logs.map((log, index) => (
                <Text key={index} style={styles.logText}>{log}</Text>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>ℹ️ After Reset</Text>
          <Text style={styles.infoText}>
            After the reset, you can login with:
          </Text>
          <View style={styles.credentialsBox}>
            <Text style={styles.credentialsLabel}>Email: admin@gmail.com</Text>
            <Text style={styles.credentialsLabel}>Password: Admin7890</Text>
          </View>
          <Text style={styles.infoText}>
            A sample poll will be available for testing the voting system.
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
    backgroundColor: '#dc3545',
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
  resetSteps: {
    backgroundColor: '#fff5f5',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  stepText: {
    fontSize: 14,
    color: '#dc3545',
    marginBottom: 5,
  },
  warningText: {
    fontSize: 12,
    color: '#ff9800',
    fontStyle: 'italic',
  },
  resetButton: {
    backgroundColor: '#dc3545',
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
  resetButtonText: {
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
  credentialsBox: {
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
    padding: 15,
    marginVertical: 15,
  },
  credentialsLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
    fontFamily: 'monospace',
  },
  backButton: {
    padding: 5,
  },
});

export default QuickResetScreen;
