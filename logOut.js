import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { ref, get } from 'firebase/database';
import { realtimeDB } from '../firebase';
import { validateEmail } from '../utils/validation';

export default function LoginScreen() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);

  const { login } = useUserAuth();
  const navigation = useNavigation();

  const handleLogin = async () => {

    setError('');

    const emailValidation = validateEmail(email);

    if (!emailValidation.valid) {
      setError(emailValidation.message);
      return;
    }

    if (!password || password.length < 6) {
      setError('กรุณากรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร');
      return;
    }

    try {

      setLoading(true);

      const userCredential = await login(email, password);
      const user = userCredential.user;

      const userRef = ref(realtimeDB, `users/${user.uid}/role`);
      const snapshot = await get(userRef);

      if (!snapshot.exists()) {
        setError('ไม่พบข้อมูลผู้ใช้');
        return;
      }

      const role = snapshot.val();

      if (isAdminMode && role !== 'admin') {
        setError('คุณไม่มีสิทธิ์เข้าใช้งาน Admin');
        return;
      }

      if (role === 'admin') {
        navigation.replace('AdminDashboard');
      } else {
        navigation.replace('Main');
      }

    } catch (error) {

      console.log(error);
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');

    } finally {

      setLoading(false);

    }

  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        {isAdminMode ? "Admin Login" : "เข้าสู่ระบบ"}
      </Text>

      {error !== '' && (
        <Text style={styles.error}>{error}</Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="อีเมล"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="รหัสผ่าน"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {loading ? (

        <ActivityIndicator size="large" />

      ) : (

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>
            {isAdminMode ? "Login as Admin" : "เข้าสู่ระบบ"}
          </Text>
        </TouchableOpacity>

      )}

      <TouchableOpacity
        onPress={() => {
          setIsAdminMode(!isAdminMode);
          setError('');
        }}
      >
        <Text style={styles.switch}>
          {isAdminMode
            ? "สลับไปผู้ใช้ทั่วไป"
            : "เข้าสู่ระบบผู้ดูแล"}
        </Text>
      </TouchableOpacity>

      {!isAdminMode && (

        <TouchableOpacity
          onPress={() => navigation.navigate('Register')}
        >
          <Text style={styles.register}>
            ยังไม่มีบัญชี? สมัครสมาชิก
          </Text>
        </TouchableOpacity>

      )}

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 30,
    backgroundColor: '#fff'
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15
  },

  button: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },

  buttonText: {
    color: '#fff',
    fontSize: 18
  },

  error: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10
  },

  switch: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666'
  },

  register: {
    textAlign: 'center',
    marginTop: 10,
    color: '#2196F3'
  }

});