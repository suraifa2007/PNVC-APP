import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Button,
  Alert,
  TouchableOpacity,
  Platform,
  StatusBar
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signUp, createUserProfile } = useUserAuth();
  const navigation = useNavigation();

  const topOffset =
    Platform.OS === 'android'
      ? (StatusBar.currentHeight || 24) + 8
      : 10;

  const handleRegister = async () => {
    setError('');

    if (!email || !password) {
      setError('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signUp(email.trim(), password);

      if (!userCredential || !userCredential.user) {
        throw new Error('ไม่สามารถสร้างบัญชีผู้ใช้ได้');
      }

      const user = userCredential.user;

      // สร้างข้อมูล user ใน Firestore
      await createUserProfile(user.uid, user.email);

      Alert.alert('สำเร็จ', 'สมัครสมาชิกเรียบร้อยแล้ว');

      navigation.replace('Login');

    } catch (err) {
      console.log('Register Error:', err);

      let msg = 'เกิดข้อผิดพลาดในการสมัครสมาชิก';

      if (err.code === 'auth/email-already-in-use') {
        msg = 'อีเมลนี้ถูกใช้งานแล้ว';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'รูปแบบอีเมลไม่ถูกต้อง';
      } else if (err.code === 'auth/weak-password') {
        msg = 'รหัสผ่านต้องอย่างน้อย 6 ตัวอักษร';
      }

      setError(msg);

    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { top: topOffset }]}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Main')}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹ ย้อนกลับ</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>สมัครสมาชิก</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="อีเมล"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="รหัสผ่าน"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <View style={styles.buttonWrap}>
        <Button
          title={loading ? 'กำลังสมัคร...' : 'สมัครสมาชิก'}
          onPress={handleRegister}
          disabled={loading}
        />
      </View>

      <TouchableOpacity
        onPress={() => navigation.navigate('Login')}
        style={styles.loginLink}
      >
        <Text style={styles.linkText}>มีบัญชีอยู่แล้ว? เข้าสู่ระบบ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center'
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center'
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginBottom: 12
  },

  buttonWrap: {
    marginTop: 8
  },

  error: {
    color: '#c00',
    marginBottom: 12,
    textAlign: 'center'
  },

  loginLink: {
    marginTop: 12,
    alignItems: 'center'
  },

  linkText: {
    color: '#0766f7'
  },

  header: {
    position: 'absolute',
    left: 10
  },

  backButton: {
    padding: 8
  },

  backText: {
    color: '#0766f7',
    fontSize: 16
  }
});