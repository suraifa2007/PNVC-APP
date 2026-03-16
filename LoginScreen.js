import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { ref, get, set } from 'firebase/database';
import { realtimeDB } from '../firebase';
import { MaterialIcons } from '@expo/vector-icons';

export default function LoginScreen() {
  const navigation = useNavigation();
  const { login } = useUserAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState(null);

  const handleLogin = async () => {
    setError('');

    if (!email || !email.includes('@')) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }

    if (!password || password.length < 6) {
      setError('รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (!loginType) {
      setError('กรุณาเลือกประเภทการเข้าสู่ระบบ');
      return;
    }

    try {
      setLoading(true);

      const userCredential = await login(email, password);
      const user = userCredential.user;

      const roleRef = ref(realtimeDB, `users/${user.uid}/role`);
      const snapshot = await get(roleRef);

      // ถ้าไม่มีข้อมูล role ให้สร้างใหม่เป็น user
      if (!snapshot.exists()) {
        await set(ref(realtimeDB, `users/${user.uid}`), {
          email: user.email,
          role: 'user',
          createdAt: new Date().toISOString()
        });
      }

      const role = snapshot.val() || 'user';

      // Admin และ User ไป MainTabs เหมือนกัน
      navigation.replace('MainTabs');

    } catch (err) {
      console.log('Login error:', err);
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <MaterialIcons name="how-to-vote" size={50} color="#fff" />
          </View>
          <Text style={styles.appTitle}>PNVC Voting</Text>
        </View>

        <Text style={styles.mainTitle}>เข้าสู่ระบบ</Text>

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
          </View>
        )}

        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[styles.typeButton, loginType === 'user' && styles.typeButtonActive]}
            onPress={() => { setLoginType('user'); setError(''); }}
          >
            <MaterialIcons name="person" size={24} color={loginType === 'user' ? '#fff' : '#666'} />
            <Text style={[styles.typeText, loginType === 'user' && styles.typeTextActive]}>ผู้ใช้งาน</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.typeButton, loginType === 'admin' && styles.typeButtonActiveAdmin]}
            onPress={() => { setLoginType('admin'); setError(''); }}
          >
            <MaterialIcons name="admin-panel-settings" size={24} color={loginType === 'admin' ? '#fff' : '#666'} />
            <Text style={[styles.typeText, loginType === 'admin' && styles.typeTextActive]}>ผู้ดูแลระบบ</Text>
          </TouchableOpacity>
        </View>

        {loginType && (
          <>
            <View style={styles.inputContainer}>
              <MaterialIcons name="email" size={20} color="#666" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="อีเมล" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="lock" size={20} color="#666" style={styles.inputIcon} />
              <TextInput style={styles.input} placeholder="รหัสผ่าน" value={password} onChangeText={setPassword} secureTextEntry />
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#007AFF" />
            ) : (
              <TouchableOpacity style={[styles.button, loginType === 'admin' ? styles.buttonAdmin : styles.buttonUser]} onPress={handleLogin}>
                <Text style={styles.buttonText}>{loginType === 'admin' ? 'เข้าสู่ระบบผู้ดูแล' : 'เข้าสู่ระบบ'}</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        {!loginType && (
          <Text style={styles.selectPrompt}>เลือกประเภทการเข้าสู่ระบบ</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, justifyContent: 'center', padding: 25 },
  logoContainer: { alignItems: 'center', marginBottom: 30 },
  logoCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' },
  appTitle: { fontSize: 28, fontWeight: 'bold', color: '#333', marginTop: 15 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 25, color: '#333' },
  errorBox: { backgroundColor: '#FFEBEE', padding: 12, borderRadius: 10, marginBottom: 20 },
  error: { color: '#D32F2F', textAlign: 'center' },
  typeSelector: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30, gap: 15 },
  typeButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 25, borderRadius: 25, borderWidth: 2, borderColor: '#ddd', backgroundColor: '#fff' },
  typeButtonActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  typeButtonActiveAdmin: { backgroundColor: '#FF5722', borderColor: '#FF5722' },
  typeText: { marginLeft: 8, fontSize: 15, fontWeight: '600', color: '#666' },
  typeTextActive: { color: '#fff' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  inputIcon: { paddingLeft: 15 },
  input: { flex: 1, padding: 15, fontSize: 16, color: '#333' },
  button: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  buttonUser: { backgroundColor: '#007AFF' },
  buttonAdmin: { backgroundColor: '#FF5722' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  selectPrompt: { textAlign: 'center', color: '#999', marginTop: 30, fontSize: 16 },
});
