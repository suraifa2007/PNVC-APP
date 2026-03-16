import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import SetupAdminRTDB from '../scripts/SetupAdminRTDB';

const SetupAdminScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [autoRun, setAutoRun] = useState(true);
  const [adminUid, setAdminUid] = useState('{uid}'); // เก็บ UID เพื่อแสดงผลหลัง setup เสร็จ

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  useEffect(() => {
    if (autoRun) {
      setAutoRun(false);
      setTimeout(() => {
        executeSetup();
      }, 1000);
    }
  }, [autoRun]);

  const executeSetup = async () => {
    setLoading(true);
    setLogs([]);
    addLog('🔄 Starting admin account setup...');
    
    try {
      const result = await SetupAdminRTDB();
      
      if (result.success) {
        setAdminUid(result.user.uid); // เก็บ UID ไว้แสดงในหน้าจอ
        addLog('✅ ' + result.message);
        addLog(`🆔 User ID: ${result.user.uid}`);
        addLog('📧 Email: admin@gmail.com');
        addLog('🔑 Password: Admin7890');
        addLog('👑 Role: admin');
        addLog('📍 Stored in: Firebase Auth + Realtime Database');
        addLog('🔐 Path: /users/' + result.user.uid + '/role');
        addLog('🎉 Setup completed successfully!');
        
        Alert.alert(
          '✅ Admin Setup Complete',
          'Admin account has been created successfully!',
          [
            { text: 'Test Login', onPress: () => navigation.replace('Login') },
            { text: 'OK', style: 'default' }
          ]
        );
      } else {
        addLog('❌ ' + result.error);
        Alert.alert('❌ Setup Failed', result.error);
      }
    } catch (error) {
      const errorMessage = error.message || 'Unknown error occurred';
      addLog('❌ Error: ' + errorMessage);
      Alert.alert('❌ Setup Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔐 Admin Account Setup</Text>
      <Text style={styles.subtitle}>
        Setting up admin account in Firebase Realtime Database...
      </Text>
      
      <View style={styles.statusBox}>
        <Text style={styles.statusText}>
          {loading ? '🔄 Setting up...' : '⏳ Ready to setup'}
        </Text>
      </View>

      <View style={styles.credentialsBox}>
        <Text style={styles.credentialsTitle}>Admin Credentials:</Text>
        <Text style={styles.credentials}>📧 Email: admin@gmail.com</Text>
        <Text style={styles.credentials}>🔑 Password: Admin7890</Text>
        <Text style={styles.credentials}>👑 Role: admin</Text>
        <Text style={styles.credentials}>📍 Storage: Firebase Auth + RTDB</Text>
        {/* แก้ไขตรงนี้ให้ใช้ adminUid เพื่อไม่ให้ Error */}
        <Text style={styles.credentials}>🔐 Path: /users/{adminUid}/role</Text>
      </View>

      <TouchableOpacity 
        style={[styles.setupButton, loading && styles.disabledButton]} 
        onPress={executeSetup}
        disabled={loading}
      >
        {/* Activity Indicator แสดงผลที่นี่เมื่อ loading เป็น true */}
        {loading ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <Text style={styles.setupButtonText}>🔐 Setup Admin Account</Text>
        )}
      </TouchableOpacity>

      {logs.length > 0 && (
        <View style={styles.logContainer}>
          <Text style={styles.logTitle}>📋 Setup Logs:</Text>
          <ScrollView style={styles.logScroll}>
            {logs.map((log, index) => (
              <Text key={index} style={styles.logText}>{log}</Text>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>ℹ️ After Setup</Text>
        <Text style={styles.infoText}>
          1. After setup completes, tap "Test Login"{'\n'}
          2. Login with: admin@gmail.com / Admin7890{'\n'}
          3. System will read role from Realtime Database
        </Text>
      </View>
    </View>
  );
};

// ... ส่วน styles เหมือนเดิมที่คุณให้มา ...