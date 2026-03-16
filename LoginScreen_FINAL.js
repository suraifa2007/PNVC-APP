import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { ref, get } from 'firebase/database';
import { realtimeDB } from '../firebase';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { login } = useUserAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const handleLogin = async () => {
    setError('');

    // Email validation
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address');
      return;
    }

    // Password validation
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);

      // Firebase Authentication
      const userCredential = await login(email, password);
      const user = userCredential.user;

      // Get user role from Realtime Database
      const roleRef = ref(realtimeDB, `users/${user.uid}/role`);
      const snapshot = await get(roleRef);

      if (!snapshot.exists()) {
        setError('User profile not found. Please contact administrator.');
        setLoading(false);
        return;
      }

      const role = snapshot.val();

      // Admin mode validation
      if (isAdminMode && role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      // Navigate based on role
      if (role === 'admin') {
        navigation.replace('AdminDashboard');
      } else {
        navigation.replace('Vote');
      }

    } catch (err) {
      console.error('Login error:', err);
      let errorMessage = 'Login failed. Please try again.';
      
      // Handle specific Firebase errors
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'User not found. Please check your email.';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email format.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later.';
      } else if (err.code === 'auth/user-disabled') {
        errorMessage = 'Account disabled. Please contact administrator.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const topOffset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 10;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={[styles.header, { top: topOffset }]}>
        <TouchableOpacity 
          onPress={() => navigation.canGoBack() && navigation.goBack()} 
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.headerSection}>
          <Text style={[styles.title, isAdminMode && styles.adminTitle]}>
            {isAdminMode ? 'Admin Login' : 'Welcome Back'}
          </Text>
          {isAdminMode && (
            <Text style={styles.adminSubtitle}>Administrator access required</Text>
          )}
        </View>

        {error !== '' && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.formSection}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={[styles.input, isAdminMode && styles.adminInput]}
            placeholder="Enter your email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />
        </View>

        <View style={styles.formSection}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={[styles.input, isAdminMode && styles.adminInput]}
            placeholder="Enter your password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.loginButton,
            loading && styles.disabledButton,
            isAdminMode && styles.adminButton
          ]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : (
            <Text style={styles.loginButtonText}>
              {isAdminMode ? 'Login as Admin' : 'Login'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchModeButton}
          onPress={() => {
            setIsAdminMode(!isAdminMode);
            setError('');
          }}
        >
          <Text style={[styles.switchModeText, isAdminMode && styles.adminSwitchText]}>
            {isAdminMode 
              ? 'Switch to User Login' 
              : 'Login as Administrator'
            }
          </Text>
        </TouchableOpacity>

        {!isAdminMode && (
          <View style={styles.registerSection}>
            <Text style={styles.registerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    position: 'absolute',
    left: 15,
    zIndex: 10,
  },
  backButton: {
    padding: 10,
  },
  backText: {
    color: '#4A90E2',
    fontSize: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingTop: 80,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  adminTitle: {
    color: '#dc3545',
  },
  adminSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffcdd2',
  },
  errorText: {
    color: '#dc3545',
    textAlign: 'center',
    fontSize: 14,
  },
  formSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e1e4e8',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  adminInput: {
    backgroundColor: '#fff5f5',
    borderColor: '#ffcdd2',
  },
  loginButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  adminButton: {
    backgroundColor: '#dc3545',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchModeButton: {
    alignItems: 'center',
    padding: 15,
  },
  switchModeText: {
    color: '#666',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  adminSwitchText: {
    color: '#dc3545',
  },
  registerSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  registerText: {
    color: '#666',
    fontSize: 14,
    marginBottom: 5,
  },
  registerLink: {
    color: '#4A90E2',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
