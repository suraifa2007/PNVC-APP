// screens/SettingScreen.js
import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';

export default function SettingScreen() {
  const navigation = useNavigation();
  const { user, logOut, userData, loading: authLoading } = useUserAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [authLoading]);

  const handleLogout = async () => {
    try {
      await logOut();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    } catch (error) {
      console.log('Logout Error:', error);
    }
  };

  // ฟังก์ชันแสดงชื่อบทบาทหลักตาม Role
  const getRoleDisplayText = () => {
    if (loading) return 'กำลังโหลด...';
    if (!user) return 'ยินดีต้อนรับ';
    
    switch (userData?.role) {
      case 'admin':
        return 'แอดมิน';
      case 'user':
        return 'ผู้ใช้งานระบบ';
      default:
        return 'ผู้ใช้งานระบบ';
    }
  };

  const getRoleColor = () => {
    if (userData?.role === 'admin') return '#dc3545';
    return '#4A90E2';
  };

  const getRoleBadgeText = () => {
    if (userData?.role === 'admin') return 'ผู้ดูแลระบบ';
    return 'ผู้ใช้ทั่วไป';
  };

  const SettingItem = ({ title, onPress, color = '#333', subText = '' }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <View>
          <Text style={[styles.menuItemText, { color }]}>{title}</Text>
          {subText ? <Text style={styles.subText}>{subText}</Text> : null}
        </View>
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  if (loading && user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>การตั้งค่า</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>กำลังโหลดข้อมูลผู้ใช้...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>การตั้งค่า</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: getRoleColor() }]}>
            <Text style={styles.avatarText}>
              {user?.email ? user.email[0].toUpperCase() : '?'}
            </Text>
          </View>

          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: getRoleColor() }]}>
              {getRoleDisplayText()}
            </Text>
            <Text style={styles.userEmail}>
              {user ? user.email : 'กรุณาเข้าสู่ระบบ'}
            </Text>
            {user && userData?.role && (
              <View style={[styles.roleBadge, { backgroundColor: getRoleColor() }]}>
                <Text style={styles.roleBadgeText}>
                  {getRoleBadgeText()}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          {user ? (
            <>
              <Text style={styles.sectionLabel}>บัญชี</Text>

              <View style={styles.menuGroup}>
                <SettingItem
                  title="แก้ไขโปรไฟล์"
                  color="#4A90E2"
                  onPress={() => navigation.navigate('EditProfile')}
                />

                <SettingItem
                  title="เปลี่ยนรหัสผ่าน"
                  color="#4A90E2"
                  onPress={() => navigation.navigate('ChangePassword')}
                />
              </View>

              <Text style={styles.sectionLabel}>แอปพลิเคชัน</Text>

              <View style={styles.menuGroup}>
                <SettingItem
                  title="การแจ้งเตือน"
                  color="#666"
                  onPress={() => navigation.navigate('Notifications')}
                />

                <SettingItem
                  title="เกี่ยวกับเรา"
                  color="#666"
                  subText="v1.0.0"
                  onPress={() => navigation.navigate('About')}
                />
              </View>

              {userData?.role === 'admin' && (
                <>
                  <Text style={styles.sectionLabel}>การจัดการระบบ</Text>
                  <View style={styles.menuGroup}>
                    <SettingItem
                      title="แผงควบคุมผู้ดูแลระบบ"
                      color="#dc3545"
                      onPress={() => navigation.replace('AdminDashboard')}
                    />
                  </View>
                </>
              )}

              <TouchableOpacity
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Text style={styles.logoutButtonText}>
                  ออกจากระบบ
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.authGroup}>
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={() => navigation.navigate('Login')}
              >
                <Text style={styles.loginBtnText}>เข้าสู่ระบบ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.registerBtn}
                onPress={() => navigation.navigate('Register')}
              >
                <Text style={styles.registerBtnText}>
                  สมัครสมาชิกใหม่
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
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

  profileCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',

    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4
      },
      android: {
        elevation: 3
      }
    }),
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    fontSize: 24,
    color: '#FFF',
    fontWeight: 'bold',
  },

  userInfo: {
    marginLeft: 15,
    flex: 1,
  },

  userName: {
    fontSize: 18,
    fontWeight: 'bold',
  },

  userEmail: {
    fontSize: 14,
    color: '#8E8E93',
  },

  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
    alignSelf: 'flex-start',
  },

  roleBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  section: {
    paddingHorizontal: 20,
  },

  sectionLabel: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 8,
    marginLeft: 5,
    textTransform: 'uppercase',
  },

  menuGroup: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },

  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },

  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
  },

  subText: {
    fontSize: 12,
    color: '#BBB',
  },

  arrow: {
    fontSize: 20,
    color: '#C7C7CC',
  },

  authGroup: {
    marginTop: 10,
  },

  loginBtn: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },

  loginBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  registerBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },

  registerBtnText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 16,
  },

  logoutButton: {
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },

  logoutButtonText: {
    color: '#FF3B30',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
