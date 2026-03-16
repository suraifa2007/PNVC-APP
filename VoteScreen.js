import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ref, onValue, get, set, update, remove, push } from 'firebase/database';
import { realtimeDB, auth } from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

export default function VoteScreen({ navigation }) {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userVotes, setUserVotes] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [editingPoll, setEditingPoll] = useState(null);
  const [title, setTitle] = useState('');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [option3, setOption3] = useState('');
  const { userData, logOut, loading: authLoading } = useUserAuth();
  
  // Admin เห็นปุ่มทั้งหมด, User ไม่เห็น
  const isAdminUser = userData?.role === 'admin';

  // รอให้ auth โหลดเสร็จก่อน
  if (authLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  const loadData = useCallback(async () => {
    try {
      const pollsRef = ref(realtimeDB, 'votes');
      
      const unsubscribe = onValue(pollsRef, (snapshot) => {
        try {
          if (!snapshot.exists()) {
            setPolls([]);
            setLoading(false);
            setRefreshing(false);
            return;
          }
          
          const data = snapshot.val();
          const pollsList = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          })).filter(poll => poll && poll.title)
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

          setPolls(pollsList);
          setLoading(false);
          setRefreshing(false);
        } catch (error) {
          console.error('Error processing polls data:', error);
          setLoading(false);
          setRefreshing(false);
        }
      }, (error) => {
        console.error('Error loading polls from Firebase:', error);
        setLoading(false);
        setRefreshing(false);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up listeners:', error);
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const checkUserVotes = useCallback(async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    try {
      const votesRecordRef = ref(realtimeDB, 'votes_record');
      const snapshot = await get(votesRecordRef);
      
      if (snapshot.exists()) {
        const data = snapshot.val();
        const votedPolls = {};
        
        Object.keys(data).forEach(pollId => {
          if (data[pollId][userId]) {
            votedPolls[pollId] = data[pollId][userId].option;
          }
        });
        
        setUserVotes(votedPolls);
      }
    } catch (error) {
      console.error('Error checking user votes:', error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = loadData();
    return () => {
      if (unsubscribe && typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [loadData]);

  useEffect(() => {
    if (!loading) {
      checkUserVotes();
    }
  }, [loading, checkUserVotes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
    checkUserVotes();
  }, [loadData, checkUserVotes]);

  const navigateToDetail = (poll) => {
    navigation.navigate("VoteDetail", {
      poll: poll
    });
  };

  const openAddModal = () => {
    setEditingPoll(null);
    setTitle('');
    setOption1('');
    setOption2('');
    setOption3('');
    setShowModal(true);
  };

  const openEditModal = (poll) => {
    setEditingPoll(poll);
    setTitle(poll.title || '');
    setOption1(poll.option1 || '');
    setOption2(poll.option2 || '');
    setOption3(poll.option3 || '');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!title.trim() || !option1.trim() || !option2.trim() || !option3.trim()) {
      Alert.alert('Error', 'กรุณากรอกข้อมูลให้ครบ');
      return;
    }

    try {
      if (editingPoll) {
        await update(ref(realtimeDB, `votes/${editingPoll.id}`), {
          title: title.trim(),
          option1: option1.trim(),
          option2: option2.trim(),
          option3: option3.trim()
        });
      } else {
        const newKey = push(ref(realtimeDB, 'votes')).key;
        await set(ref(realtimeDB, `votes/${newKey}`), {
          title: title.trim(),
          option1: option1.trim(),
          option2: option2.trim(),
          option3: option3.trim(),
          count1: 0,
          count2: 0,
          count3: 0
        });
      }
      setShowModal(false);
    } catch (error) {
      Alert.alert('Error', 'เกิดข้อผิดพลาด');
    }
  };

  const handleDelete = (poll) => {
    Alert.alert('ยืนยัน', `ลบ "${poll.title}"?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ลบ', style: 'destructive', onPress: async () => {
        await remove(ref(realtimeDB, `votes/${poll.id}`));
      }}
    ]);
  };

  const handleReset = (poll) => {
    Alert.alert('ยืนยัน', `รีเซ็ต "${poll.title}"?`, [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'รีเซ็ต', onPress: async () => {
        await update(ref(realtimeDB, `votes/${poll.id}`), { count1: 0, count2: 0, count3: 0 });
        await remove(ref(realtimeDB, `votes_record/${poll.id}`));
      }}
    ]);
  };

  const handleResetAll = () => {
    Alert.alert('ยืนยัน', 'รีเซ็ตการโหวตทั้งหมด?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'รีเซ็ตทั้งหมด', style: 'destructive', onPress: async () => {
        try {
          for (const poll of polls) {
            await update(ref(realtimeDB, `votes/${poll.id}`), { count1: 0, count2: 0, count3: 0 });
            await remove(ref(realtimeDB, `votes_record/${poll.id}`));
          }
        } catch (error) {
          console.error('Reset all error:', error);
        }
      }}
    ]);
  };

  const getTotal = (poll) => (poll.count1 || 0) + (poll.count2 || 0) + (poll.count3 || 0);

  const renderPollItem = useCallback(({ item, index }) => {
    const hasVoted = !!userVotes[item.id];
    
    return (
      <View style={styles.cardWrapper}>
        <TouchableOpacity
          style={[styles.pollCard, hasVoted && styles.pollCardVoted]}
          activeOpacity={0.8}
          onPress={() => isAdminUser ? openEditModal(item) : navigateToDetail(item)}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.numberBadge, hasVoted && styles.numberBadgeVoted]}>
              <Text style={[styles.numberText, hasVoted && styles.numberTextVoted]}>{index + 1}</Text>
            </View>
            <Text style={styles.pollTitle} numberOfLines={2}>{item.title}</Text>
            {isAdminUser && (
              <View style={styles.adminActions}>
                <TouchableOpacity onPress={openAddModal} style={styles.adminActionBtn}>
                  <MaterialIcons name="add" size={22} color="#4CAF50" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => openEditModal(item)} style={styles.adminActionBtn}>
                  <MaterialIcons name="edit" size={22} color="#007AFF" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item)} style={styles.adminActionBtn}>
                  <MaterialIcons name="delete" size={22} color="#F44336" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {isAdminUser && (
            <View style={styles.optionsContainer}>
              <Text>1. {item.option1} ({item.count1 || 0})</Text>
              <Text>2. {item.option2} ({item.count2 || 0})</Text>
              <Text>3. {item.option3} ({item.count3 || 0})</Text>
            </View>
          )}
          
          <View style={styles.cardFooter}>
            {isAdminUser ? (
              <>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleReset(item)}>
                  <MaterialIcons name="refresh" size={16} color="#FF9800" />
                  <Text style={{color:'#FF9800',marginLeft:4,fontSize:12}}>รีเซ็ต</Text>
                </TouchableOpacity>
                <Text style={styles.voteCount}>{getTotal(item)} โหวต</Text>
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
                  <MaterialIcons name="delete" size={16} color="#F44336" />
                  <Text style={{color:'#F44336',marginLeft:4,fontSize:12}}>ลบ</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={[styles.statusBadge, hasVoted ? styles.statusVoted : styles.statusPending]}>
                <Text style={styles.statusText}>
                  {hasVoted ? 'โหวตแล้ว' : 'รอการโหวต'}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  }, [navigateToDetail, userVotes, isAdminUser]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000FF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        {isAdminUser ? (
          <TouchableOpacity onPress={() => { logOut(); navigation.replace('Login'); }} style={styles.backButton}>
            <MaterialIcons name="logout" size={24} color="#F44336" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        )}
        <View>
          <Text style={styles.headerTitle}>{isAdminUser ? 'จัดการโหวต' : 'การโหวต'}</Text>
          <Text style={styles.headerSubtitle}>Role: {userData?.role || 'unknown'}</Text>
        </View>
        <View style={styles.headerRight}>
          {isAdminUser && (
            <>
              <TouchableOpacity onPress={handleResetAll} style={styles.headerBtn}>
                <MaterialIcons name="restart-alt" size={24} color="#FF9800" />
              </TouchableOpacity>
              <TouchableOpacity onPress={openAddModal} style={styles.headerBtn}>
                <MaterialIcons name="add" size={24} color="#4CAF50" />
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity onPress={() => navigation.navigate('UserVoteHistory')} style={styles.headerBtn}>
            <MaterialIcons name="history" size={24} color="#0000FF" />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={polls}
        renderItem={renderPollItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#0000FF']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>ยังไม่มีการโหวต</Text>
          </View>
        }
      />

      {isAdminUser && (
        <Modal visible={showModal} transparent animationType="slide">
          <View style={styles.modalBg}>
            <View style={styles.modal}>
              <Text style={styles.modalTitle}>{editingPoll ? 'แก้ไขโหวต' : 'สร้างโหวตใหม่'}</Text>
              <TextInput style={styles.input} placeholder="หัวข้อโหวต" value={title} onChangeText={setTitle} />
              <TextInput style={styles.input} placeholder="ตัวเลือกที่ 1" value={option1} onChangeText={setOption1} />
              <TextInput style={styles.input} placeholder="ตัวเลือกที่ 2" value={option2} onChangeText={setOption2} />
              <TextInput style={styles.input} placeholder="ตัวเลือกที่ 3" value={option3} onChangeText={setOption3} />
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}><Text style={styles.saveBtnText}>บันทึก</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setShowModal(false)}><Text style={styles.cancelText}>ยกเลิก</Text></TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#fff', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, elevation: 4 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#0000FF' },
  headerSubtitle: { fontSize: 12, color: '#666' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerBtn: { padding: 8 },
  listContainer: { padding: 16, paddingTop: 20 },
  cardWrapper: { marginBottom: 16 },
  pollCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, elevation: 4, borderWidth: 2, borderColor: '#f0f0f0' },
  pollCardVoted: { backgroundColor: '#f0fff4', borderColor: '#4CAF50' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  adminActions: { flexDirection: 'row', alignItems: 'center' },
  adminActionBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', marginLeft: 10, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.15, shadowRadius: 2 },
  numberBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#e3f2fd', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  numberBadgeVoted: { backgroundColor: '#4CAF50' },
  numberText: { fontSize: 16, fontWeight: 'bold', color: '#0000FF' },
  numberTextVoted: { color: '#fff' },
  pollTitle: { flex: 1, fontSize: 18, fontWeight: 'bold', color: '#333', marginRight: 10 },
  optionsContainer: { backgroundColor: '#f5f5f5', padding: 10, borderRadius: 8, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  voteCount: { fontWeight: 'bold', color: '#4CAF50' },
  statusBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  statusVoted: { backgroundColor: '#4CAF50' },
  statusPending: { backgroundColor: '#FF9800' },
  statusText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 20, fontWeight: 'bold', color: '#666' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14, marginBottom: 12, fontSize: 16 },
  saveBtn: { backgroundColor: '#007AFF', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelText: { color: '#666', textAlign: 'center', padding: 15 },
});
