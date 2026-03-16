// screens/LoginScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, userData, loading: authLoading } = useUserAuth();
  const navigation = useNavigation();
  const topOffset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 10;

  // Auto-redirect based on user role when userData is available
  useEffect(() => {
    if (!authLoading && userData) {
      console.log('🔄 Auto-redirecting based on role:', userData.role);
      
      if (userData.role === 'admin') {
        console.log('✅ Admin user detected, redirecting to AdminDashboard');
        navigation.replace('AdminDashboard');
      } else if (userData.role === 'user') {
        console.log('✅ User detected, redirecting to Main');
        navigation.replace('Main');
      } else {
        console.log('⚠️ Unknown role, redirecting to Main');
        navigation.replace('Main');
      }
    }
  }, [userData, authLoading, navigation]);

  const handleLogin = async () => {
    setError('');
    if (!email || !password) {
      setError('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    try {
      setLoading(true);
      
      // Login via Firebase Authentication
      const userCredential = await login(email, password);
      const user = userCredential.user;
      
      console.log('🔐 User logged in successfully:', user.uid);
      console.log('📧 User email:', user.email);
      
      // UserAuthContext will automatically fetch user data from Realtime Database
      // and handle role-based routing in the useEffect above
      
    } catch (err) {
      console.error('❌ Login error:', err);
      let errorMessage = 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
      
      if (err.code) {
        switch (err.code) {
          case 'auth/user-not-found':
            errorMessage = 'ไม่พบผู้ใช้นี้ในระบบ';
            break;
          case 'auth/wrong-password':
            errorMessage = 'รหัสผ่านไม่ถูกต้อง';
            break;
          case 'auth/invalid-email':
            errorMessage = 'รูปแบบอีเมลไม่ถูกต้อง';
            break;
          case 'auth/user-disabled':
            errorMessage = 'บัญชีผู้ใช้นี้ถูกระงับการใช้งาน';
            break;
          case 'auth/too-many-requests':
            errorMessage = 'มีคำขอมากเกินไป กรุณาลองใหม่ภายหลัง';
            break;
          case 'auth/network-request-failed':
            errorMessage = 'เครือขามูลเครือขามูลไม่สำเร็จ กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
            break;
          default:
            errorMessage = err.message || errorMessage;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  // Show loading indicator while auth is loading
  if (authLoading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>กำลังตรวจสอบข้อมูลผู้ใช้...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <View style={[styles.header, { top: topOffset }]}>
        <TouchableOpacity onPress={() => navigation.canGoBack() && navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ ย้อนกลับ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerSection}>
        <Text style={styles.title}>เข้าสู่ระบบ</Text>
        <Text style={styles.subtitle}>กรุณากรอกข้อมูลเพื่อเข้าใช้งานระบบ</Text>
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="อีเมล"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />

        <TextInput
          style={styles.input}
          placeholder="รหัสผ่าน"
          placeholderTextColor="#999"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />

        <View style={styles.buttonWrap}>
          {loading ? (
            <ActivityIndicator size="large" color="#4A90E2" />
          ) : (
            <TouchableOpacity 
              style={styles.loginBtn} 
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginBtnText}>เข้าสู่ระบบ</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.footerSection}>
        <Text style={styles.footerText}>ยังไม่มีบัญชี?</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Register')} 
          style={styles.registerLink}
        >
          <Text style={styles.registerLinkText}>สมัครสมาชิก</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  header: {
    position: 'absolute',
    left: 15,
    top: 0,
    zIndex: 10,
  },
  backButton: {
    padding: 10,
  },
  backText: {
    color: '#4A90E2',
    fontSize: 16,
  },
  headerSection: {
    marginTop: 80,
    marginBottom: 30,
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    lineHeight: 22,
  },
  formContainer: {
    paddingHorizontal: 30,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  buttonWrap: {
    marginTop: 10,
    marginBottom: 30,
  },
  loginBtn: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorBox: {
    backgroundColor: '#ffebee',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    marginHorizontal: 30,
    borderWidth: 1,
    borderColor: '#ffcdd2',
  },
  errorText: {
    color: '#d32f2f',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '500',
  },
  footerSection: {
    paddingHorizontal: 30,
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  registerLink: {
    padding: 8,
  },
  registerLinkText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginScreen;
