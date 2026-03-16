// screens/CreateAdminScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { ref, set, get } from 'firebase/database';
import { realtimeDB } from '../firebase';
import { validateEmail } from '../utils/validation';

const CreateAdminScreen = ({ navigation }) => {
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('Admin7890');
  const [displayName, setDisplayName] = useState('System Administrator');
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
      // Validate email
      const emailValidation = validateEmail(email);
      if (!emailValidation.valid) {
        addLog('❌ Invalid email: ' + emailValidation.message);
        Alert.alert('Error', emailValidation.message);
        return;
      }

      if (password.length < 6) {
        addLog('❌ Password must be at least 6 characters');
        Alert.alert('Error', 'Password must be at least 6 characters');
        return;
      }

      addLog('Creating Firebase Auth account...');
      
      // Create user with Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      addLog('✅ Firebase Auth account created');
      addLog('User ID: ' + user.uid);

      // Check if user already exists in Realtime Database
      const userRef = ref(realtimeDB, `users/${user.uid}`);
      const userSnapshot = await get(userRef);
      
      if (userSnapshot.exists()) {
        addLog('⚠️ User already exists in database, updating role...');
      } else {
        addLog('Creating user profile in Realtime Database...');
      }

      // Create/update user profile with admin role
      const userProfile = {
        email: email,
        displayName: displayName,
        role: 'admin',
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        permissions: [
          'admin_access',
          'create_polls',
          'manage_users',
          'view_statistics',
          'system_settings'
        ]
      };

      await set(userRef, userProfile);
      addLog('✅ Admin profile created in Realtime Database');
      addLog('Role: admin');
      addLog('Permissions assigned: ' + userProfile.permissions.join(', '));

      Alert.alert(
        'Success',
        'Admin account created successfully!\n\nEmail: ' + email + '\nPassword: ' + password + '\n\nYou can now login to the admin dashboard.',
        [
          { 
            text: 'Go to Login', 
            onPress: () => navigation.navigate('Login') 
          }
        ]
      );

      addLog('✅ Admin account setup completed successfully!');

    } catch (error) {
      let errorMessage = 'Unknown error occurred';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already exists. Try using a different email or reset the existing account.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use a stronger password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else {
        errorMessage = error.message;
      }
      
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Admin Account</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>🔐 Create Admin Account</Text>
          <Text style={styles.infoText}>
            Create an administrator account for managing the voting system. This account will have full access to all admin features.
          </Text>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter admin email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
          />
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter admin password"
            placeholderTextColor="#999"
            secureTextEntry
            editable={!loading}
          />
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Enter display name"
            placeholderTextColor="#999"
            editable={!loading}
          />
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
  },
  formSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  createButton: {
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
  createButtonText: {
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

export default CreateAdminScreen;
