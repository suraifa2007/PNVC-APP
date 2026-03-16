// screens/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { useUserAuth } from '../context/UserAuthContext';
import { useVoting } from '../context/VotingContext';
import { useNavigation } from '@react-navigation/native';
import UserList from '../components/UserList';
import VotingStats from '../components/VotingStats';
import SystemControls from '../components/SystemControls';

function AdminDashboard() {
  const { logout, user, userData } = useUserAuth();
  const { fetchPolls } = useVoting();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('users');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Check user role and redirect if not admin
  useEffect(() => {
    if (userData && userData.role !== 'admin') {
      console.log('❌ Non-admin user trying to access AdminDashboard, redirecting...');
      Alert.alert(
        'Access Denied',
        'You need administrator privileges to access this page.',
        [
          { text: 'OK', onPress: () => navigation.replace('Main') }
        ]
      );
    }
  }, [userData, navigation]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  const refreshData = () => {
    setRefreshTrigger(prev => prev + 1);
    fetchPolls(); // Refresh polls data
  };

  const tabs = [
    { id: 'users', title: 'Users', icon: '👥' },
    { id: 'polls', title: 'Polls', icon: '📊' },
    { id: 'system', title: 'System', icon: '⚙️' }
  ];

  const TabButton = ({ tab, isActive }) => (
    <TouchableOpacity
      style={[styles.tabButton, isActive && styles.activeTabButton]}
      onPress={() => setActiveTab(tab.id)}
    >
      <Text style={[styles.tabIcon, isActive && styles.activeTabIcon]}>
        {tab.icon}
      </Text>
      <Text style={[styles.tabText, isActive && styles.activeTabText]}>
        {tab.title}
      </Text>
    </TouchableOpacity>
  );

  // If user is not admin, show access denied
  if (userData && userData.role !== 'admin') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#dc3545" />
        
        <View style={styles.accessDeniedContainer}>
          <View style={styles.accessDeniedBox}>
            <Text style={styles.accessDeniedTitle}>🚫 Access Denied</Text>
            <Text style={styles.accessDeniedMessage}>
              You need administrator privileges to access the Admin Dashboard.
            </Text>
            <Text style={styles.accessDeniedSubMessage}>
              Please contact your system administrator if you believe this is an error.
            </Text>
          </View>
          
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.replace('Main')}
          >
            <Text style={styles.backButtonText}>← Back to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#dc3545" />
      
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>
            Welcome, {user?.email || 'Admin'}
          </Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={refreshData}>
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        {tabs.map(tab => (
          <TabButton
            key={tab.id}
            tab={tab}
            isActive={activeTab === tab.id}
          />
        ))}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeTab === 'users' && <UserList refreshTrigger={refreshTrigger} />}
        {activeTab === 'polls' && <VotingStats refreshTrigger={refreshTrigger} />}
        {activeTab === 'system' && <SystemControls />}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  accessDeniedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa'
  },
  accessDeniedBox: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#dc3545',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 15,
    textAlign: 'center'
  },
  accessDeniedMessage: {
    fontSize: 18,
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
    lineHeight: 24
  },
  accessDeniedSubMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20
  },
  backButton: {
    backgroundColor: '#4A90E2',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  header: {
    backgroundColor: '#dc3545',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerContent: { flex: 1 },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff'
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffcdd2',
    marginTop: 4
  },
  refreshButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20
  },
  refreshIcon: { fontSize: 20 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: -10,
    borderRadius: 10,
    padding: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  tabButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 8
  },
  activeTabButton: {
    backgroundColor: '#dc3545'
  },
  tabIcon: { fontSize: 20, marginBottom: 4 },
  activeTabIcon: {},
  tabText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500'
  },
  activeTabText: {
    color: '#fff'
  },
  content: {
    flex: 1,
    padding: 15
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff'
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});

export default AdminDashboard;
