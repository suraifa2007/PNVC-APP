// screens/Login.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';

function Login() {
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
            errorMessage = 'เครือข่ายขัดข้อง กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต';
            break;
          default:
            errorMessage = err.message || errorMessage;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  // 1. First instance: Loading UI when checking auth state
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
          {/* 2. Second instance: Loading UI when pressing login button */}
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

// ... styles remain the same