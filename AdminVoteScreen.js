import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  StatusBar,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ref, onValue, set, update, remove, push } from 'firebase/database';
import { realtimeDB } from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

export default function AdminVoteScreen({ navigation }) {
  const { logOut } = useUserAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPoll, setEditingPoll] = useState(null);
  const [title, setTitle] = useState('');
  const [option1, setOption1] = useState('');
  const [option2, setOption2] = useState('');
  const [option3, setOption3] = useState('');

  useEffect(() => {
    loadPolls();
  }, []);

  const loadPolls = () => {
    const pollsRef = ref(realtimeDB, 'votes');
    onValue(pollsRef, (snapshot) => {
      if (!snapshot.exists()) {
        setPolls([]);
        setLoading(false);
        return;
      }
      const data = snapshot.val();
      const pollsList = Object.keys(data).map(key => ({
        id: key,
        ...data[key]
      }));
      setPolls(pollsList);
      setLoading(false);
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
      }}
    ]);
  };

  const getTotal = (poll) => (poll.count1 || 0) + (poll.count2 || 0) + (poll.count3 || 0);

  if (loading) {
    return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color="#007AFF" /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#007AFF" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { logOut(); navigation.replace('Login'); }} style={styles.headerBtn}>
          <MaterialIcons name="logout" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>จัดการโหวต</Text>
        <TouchableOpacity onPress={openAddModal} style={styles.addButton}>
          <MaterialIcons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={polls}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<View style={styles.empty}><Text>ยังไม่มีโหวต</Text></View>}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={styles.cardHead}>
              <View style={styles.numBox}><Text style={styles.numText}>{index + 1}</Text></View>
              <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
              <TouchableOpacity onPress={() => openEditModal(item)}>
                <MaterialIcons name="edit" size={24} color="#007AFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.options}>
              <Text>1. {item.option1} ({item.count1 || 0})</Text>
              <Text>2. {item.option2} ({item.count2 || 0})</Text>
              <Text>3. {item.option3} ({item.count3 || 0})</Text>
            </View>
            <View style={styles.footer}>
              <TouchableOpacity style={styles.btnReset} onPress={() => handleReset(item)}>
                <MaterialIcons name="refresh" size={18} color="#FF9800" />
                <Text style={{color:'#FF9800',marginLeft:4}}>รีเซ็ต</Text>
              </TouchableOpacity>
              <Text style={styles.total}>{getTotal(item)} โหวต</Text>
              <TouchableOpacity style={styles.btnDelete} onPress={() => handleDelete(item)}>
                <MaterialIcons name="delete" size={18} color="#F44336" />
                <Text style={{color:'#F44336',marginLeft:4}}>ลบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{editingPoll ? 'แก้ไข' : 'สร้างโหวต'}</Text>
            <TextInput style={styles.input} placeholder="หัวข้อ" value={title} onChangeText={setTitle} />
            <TextInput style={styles.input} placeholder="ตัวเลือก 1" value={option1} onChangeText={setOption1} />
            <TextInput style={styles.input} placeholder="ตัวเลือก 2" value={option2} onChangeText={setOption2} />
            <TextInput style={styles.input} placeholder="ตัวเลือก 3" value={option3} onChangeText={setOption3} />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}><Text style={styles.saveText}>บันทึก</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setShowModal(false)}><Text style={styles.cancelText}>ยกเลิก</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#007AFF' },
  headerBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  addButton: { backgroundColor: '#4CAF50', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  numBox: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  numText: { color: '#fff', fontWeight: 'bold' },
  title: { flex: 1, fontSize: 16, fontWeight: 'bold', marginRight: 10 },
  options: { backgroundColor: '#f5f5f5', padding: 10, borderRadius: 8, marginBottom: 12 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 },
  btnReset: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  btnDelete: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  total: { fontWeight: 'bold', color: '#4CAF50' },
  empty: { alignItems: 'center', paddingTop: 60 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 12 },
  saveBtn: { backgroundColor: '#007AFF', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  cancelText: { color: '#666', textAlign: 'center', padding: 15 },
});
