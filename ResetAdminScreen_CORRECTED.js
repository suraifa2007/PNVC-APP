// screens/ResetAdminScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { ref, set, remove, get } from 'firebase/database';
import { realtimeDB } from '../firebase';

const ResetAdminScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const resetAdminSystem = async () => {
    setLoading(true);
    setLogs([]);
    addLog('Starting admin system reset...');
    
    try {
      // 1. Clear all users
      addLog('Clearing all users...');
      const usersRef = ref(realtimeDB, 'users');
      await set(usersRef, {});
      addLog('✅ All users cleared');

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

      // 4. Create new admin user
      addLog('Creating new admin user...');
      const adminRef = ref(realtimeDB, 'users/admin_user_id'); // This should be replaced with actual admin UID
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
      addLog('✅ Admin user created');

      // 5. Create sample polls
      addLog('Creating sample polls...');
      
      const samplePoll1Ref = ref(realtimeDB, 'votes/poll_1');
      await set(samplePoll1Ref, {
        title: 'What is your favorite programming language?',
        description: 'Choose your preferred programming language for development',
        option1: 'JavaScript',
        option2: 'Python',
        option3: 'Java',
        count1: 0,
        count2: 0,
        count3: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'admin_user_id'
      });

      const samplePoll2Ref = ref(realtimeDB, 'votes/poll_2');
      await set(samplePoll2Ref, {
        title: 'Which mobile framework do you prefer?',
        description: 'Vote for your favorite mobile development framework',
        option1: 'React Native',
        option2: 'Flutter',
        option3: 'Native iOS/Android',
        count1: 0,
        count2: 0,
        count3: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'admin_user_id'
      });

      addLog('✅ Sample polls created');

      Alert.alert(
        'Reset Complete',
        'Admin system has been completely reset!\n\nAdmin: admin@gmail.com\nPassword: (Set via Firebase Auth)\n\nSample polls created for testing.',
        [{ text: 'OK' }]
      );

      addLog('✅ Admin system reset completed successfully!');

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
        <Text style={styles.headerTitle}>Reset Admin System</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🔄 Reset Admin System</Text>
          <Text style={styles.infoText}>
            This will completely reset the entire voting system:
          </Text>
          <View style={styles.resetSteps}>
            <Text style={styles.stepText}>• Clear all users</Text>
            <Text style={styles.stepText}>• Clear all votes</Text>
            <Text style={styles.stepText}>• Clear user vote history</Text>
            <Text style={styles.stepText}>• Create new admin account</Text>
            <Text style={styles.stepText}>• Create sample polls</Text>
          </View>
          <Text style={styles.warningText}>
            ⚠️ DANGER: This will delete ALL data and cannot be undone!
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.resetButton, loading && styles.disabledButton]} 
          onPress={resetAdminSystem}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Text style={styles.resetButtonText}>Reset Admin System</Text>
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
          <Text style={styles.infoTitle}>ℹ️ Important Notes</Text>
          <Text style={styles.infoText}>
            After reset:
          </Text>
          <View style={styles.notesBox}>
            <Text style={styles.noteText}>• You'll need to create the admin user in Firebase Auth</Text>
            <Text style={styles.noteText}>• Use email: admin@gmail.com</Text>
            <Text style={styles.noteText}>• Set password: Admin7890 (or your choice)</Text>
            <Text style={styles.noteText}>• Sample polls will be ready for testing</Text>
          </View>
          <Text style={styles.infoText}>
            The database structure will be ready but you need to create the Firebase Auth user separately.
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
    color: '#dc3545',
    fontWeight: 'bold',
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
  notesBox: {
    backgroundColor: '#f0f4ff',
    borderRadius: 8,
    padding: 15,
    marginVertical: 15,
  },
  noteText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 5,
  },
  backButton: {
    padding: 5,
  },
});

export default ResetAdminScreen;
