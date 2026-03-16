import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { ref, get } from 'firebase/database';
import { realtimeDB } from '../firebase';
import { validateEmail } from '../utils/validation';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const { login } = useUserAuth();
  const navigation = useNavigation();
  const topOffset = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 10;

  const handleLogin = async () => {
    setError('');
    
    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.valid) {
      setError(emailValidation.message);
      return;
    }
    
    // Validate password
    if (!password || password.length < 6) {
      setError('กรุณากรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร');
      return;
    }

    try {
      setLoading(true);
      
      // 1. ล็อกอินผ่าน Firebase Auth
      const userCredential = await login(email, password);
      const user = userCredential.user;
      
      // 2. ดึง Role จาก Realtime Database
      const userRTDBRef = ref(realtimeDB, `users/${user.uid}/role`);
      const userRTDBSnapshot = await get(userRTDBRef);
      
      if (!userRTDBSnapshot.exists()) {
        setError('ไม่พบข้อมูลผู้ใช้ในระบบฐานข้อมูล');
        setLoading(false);
        return;
      }

      const userRole = userRTDBSnapshot.val();

      // 3. ตรวจสอบเงื่อนไข Admin Mode
      if (isAdminMode && userRole !== 'admin') {
        setError('❌ Access Denied: คุณไม่มีสิทธิ์เข้าใช้งานในส่วนของผู้ดูแล');
        setLoading(false);
        return;
      }

      // 4. Navigation Logic (ตามที่คุณระบุ)
      if (userRole === 'admin') {
        navigation.replace('AdminDashboard');
      } else {
        navigation.replace('Main');
      }

    } catch (err) {
      console.error('❌ Login error:', err);
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { top: topOffset }]}>
        <TouchableOpacity onPress={() => navigation.canGoBack() && navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ ย้อนกลับ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerSection}>
        <Text style={[styles.title, isAdminMode && styles.adminTitle]}>
          {isAdminMode ? 'Admin Login' : 'เข้าสู่ระบบ'}
        </Text>
        {isAdminMode && <Text style={styles.adminSubtitle}>ระบบจัดการสำหรับผู้ดูแล</Text>}
      </View>

      {error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      <TextInput
        style={[styles.input, isAdminMode && styles.adminInput]}
        placeholder="อีเมล"
        placeholderTextColor="#999"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={[styles.input, isAdminMode && styles.adminInput]}
        placeholder="รหัสผ่าน"
        placeholderTextColor="#999"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <View style={styles.buttonWrap}>
        {loading ? (
          <ActivityIndicator size="large" color={isAdminMode ? "#dc3545" : "#2196F3"} />
        ) : (
          <TouchableOpacity 
            style={[styles.loginBtn, isAdminMode ? styles.adminBtn : styles.userBtn]} 
            onPress={handleLogin}
          >
            <Text style={styles.loginBtnText}>
                {isAdminMode ? 'Login as Admin' : 'เข้าสู่ระบบ'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity 
        onPress={() => {
            setIsAdminMode(!isAdminMode);
            setError(''); 
        }} 
        style={styles.switchMode}
      >
        <Text style={[styles.switchText, isAdminMode && { color: '#dc3545' }]}>
          {isAdminMode ? 'สลับไปเข้าสู่ระบบสำหรับผู้ใช้ทั่วไป' : 'เข้าสู่ระบบสำหรับผู้ดูแล (Admin)'}
        </Text>
      </TouchableOpacity>

      {!isAdminMode && (
        <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
          <Text style={styles.linkText}>ยังไม่มีบัญชี? สมัครสมาชิก</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: '#fff' },
  headerSection: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#333' },
  adminTitle: { color: '#dc3545' },
  adminSubtitle: { textAlign: 'center', color: '#666', marginTop: 5 },
  input: { 
    backgroundColor: '#f0f4ff', 
    borderRadius: 10, 
    padding: 15, 
    marginBottom: 15, 
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0'
  },
  adminInput: { backgroundColor: '#fff5f5', borderColor: '#ffc107' },
  buttonWrap: { marginTop: 10, minHeight: 60, justifyContent: 'center' },
  loginBtn: { padding: 15, borderRadius: 10, alignItems: 'center', elevation: 2 },
  userBtn: { backgroundColor: '#2196F3' },
  adminBtn: { backgroundColor: '#dc3545' },
  loginBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  errorBox: { backgroundColor: '#ffebee', padding: 10, borderRadius: 8, marginBottom: 15 },
  errorText: { color: '#dc3545', textAlign: 'center', fontSize: 14 },
  switchMode: { marginTop: 25, alignItems: 'center', padding: 10 },
  switchText: { color: '#666', textDecorationLine: 'underline', fontWeight: '500' },
  registerLink: { marginTop: 15, alignItems: 'center' },
  linkText: { color: '#2196F3', fontWeight: '500' },
  header: { position: 'absolute', left: 15, zIndex: 10 },
  backButton: { padding: 10 },
  backText: { color: '#2196F3', fontSize: 16 },
});

export default Login;
