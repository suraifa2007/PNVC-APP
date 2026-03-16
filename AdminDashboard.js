// screens/AdminDashboard.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, StatusBar } from 'react-native';
import { useUserAuth } from '../context/UserAuthContext';
import { usePermissions } from '../context/PermissionsContext';
import { useNavigation } from '@react-navigation/native';
import UserList from '../components/UserList';
import VotingStats from '../components/VotingStats';
import SystemControls from '../components/SystemControls';
import PermissionGuard from '../components/PermissionGuard';

function AdminDashboard() {
  const { logout, user } = useUserAuth();
  const { canAccessFeature } = usePermissions();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('users');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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
  };

  const tabs = [
    { id: 'users', title: 'Users', icon: '👥' },
    { id: 'stats', title: 'Statistics', icon: '📊' },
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

  return (
    <PermissionGuard 
      feature="adminPanel" 
      customMessage="You need administrator privileges to access the Admin Dashboard."
    >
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
          {activeTab === 'users' && (
            <PermissionGuard feature="userManagement">
              <UserList refreshTrigger={refreshTrigger} />
            </PermissionGuard>
          )}
          {activeTab === 'stats' && (
            <PermissionGuard feature="statistics">
              <VotingStats refreshTrigger={refreshTrigger} />
            </PermissionGuard>
          )}
          {activeTab === 'system' && (
            <PermissionGuard feature="systemSettings">
              <SystemControls />
            </PermissionGuard>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </PermissionGuard>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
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