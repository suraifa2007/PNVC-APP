import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ref, onValue, get, update, remove } from 'firebase/database';
import { realtimeDB, auth } from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

export default function VoteDetail({ route, navigation }) {
  const pollParam = route.params;
  const pollId = pollParam?.pollId || pollParam?.poll?.id;
  const initialPollData = pollParam?.poll;
  
  const [pollData, setPollData] = useState(initialPollData || null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isVoting, setIsVoting] = useState(false);
  const { isAdmin } = useUserAuth();

  useEffect(() => {
    if (!pollId) {
      setLoading(false);
      return;
    }

    const userId = auth.currentUser?.uid;
    const pollRef = ref(realtimeDB, `votes/${pollId}`);

    const unsubscribe = onValue(pollRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        setPollData({ id: pollId, ...data });
      }
      setLoading(false);
    }, (error) => {
      console.error('Error loading poll:', error);
      setLoading(false);
    });

    const checkUserVote = async () => {
      if (!userId) return;
      try {
        const voteRef = ref(realtimeDB, `votes_record/${pollId}/${userId}`);
        const voteSnapshot = await get(voteRef);
        if (voteSnapshot.exists()) {
          const voteData = voteSnapshot.val();
          setHasVoted(true);
          setSelectedOption(voteData.option);
        }
      } catch (error) {
        console.error('Error checking user vote:', error);
      }
    };

    checkUserVote();
    return () => unsubscribe();
  }, [pollId]);

  const handleSelectOption = (optionNumber) => {
    if (!hasVoted) {
      setSelectedOption(optionNumber);
    }
  };

  const handleVote = async () => {
    const userId = auth.currentUser?.uid;
    
    if (isVoting) return;
    
    if (!userId) {
      Alert.alert('Error', 'กรุณาเข้าสู่ระบบก่อนโหวต');
      return;
    }

    if (!selectedOption) {
      Alert.alert('แจ้งเตือน', 'กรุณาเลือกตัวเลือกที่ต้องการ');
      return;
    }

    if (!pollData || !pollData.id) {
      Alert.alert('Error', 'ไม่พบข้อมูลการโหวต');
      return;
    }
    
    setIsVoting(true);
    
    try {
      const currentPollId = pollData.id;
      const pollRef = ref(realtimeDB, `votes/${currentPollId}`);
      const updateData = {};
      
      const currentCount = pollData[`count${selectedOption}`] || 0;
      updateData[`count${selectedOption}`] = currentCount + 1;
      
      await update(pollRef, updateData);

      const voteRecord = {
        option: selectedOption,
        votedAt: new Date().toISOString(),
        userId: userId
      };
      await update(ref(realtimeDB, `votes_record/${currentPollId}/${userId}`), voteRecord);
      
      setHasVoted(true);
    } catch (error) {
      console.error('Vote error:', error);
      Alert.alert('Error', 'เกิดข้อผิดพลาดในการบันทึกโหวต: ' + error.message);
    } finally {
      setIsVoting(false);
    }
  };

  const BackButton = ({ onPress }) => (
    <TouchableOpacity onPress={onPress} style={styles.backButton}>
      <MaterialIcons name="arrow-back" size={24} color="#333" />
    </TouchableOpacity>
  );

  const handleOK = () => {
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  const handleResetMyVote = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId || !pollData?.id || !selectedOption) return;

    Alert.alert('รีเซ็ตการโหวต', 'คุณต้องการรีเซ็ตการโหวตนี้?', [
      { text: 'ยกเลิก', style: 'cancel' },
      { text: 'ตกลง', onPress: async () => {
        try {
          const pollRef = ref(realtimeDB, `votes/${pollData.id}`);
          const currentCount = pollData[`count${selectedOption}`] || 0;
          if (currentCount > 0) {
            await update(pollRef, { [`count${selectedOption}`]: currentCount - 1 });
          }
          await remove(ref(realtimeDB, `votes_record/${pollData.id}/${userId}`));
          setHasVoted(false);
          setSelectedOption(null);
        } catch (error) {
          console.error('Reset error:', error);
          Alert.alert('Error', 'เกิดข้อผิดพลาด');
        }
      }}
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000FF" />
        </View>
      </SafeAreaView>
    );
  }

  if (!pollData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.headerTitle}>การโหวต</Text>
          <View style={{width: 40}} />
        </View>
        <View style={styles.content}>
          <Text style={styles.pollTitle}>ไม่พบข้อมูลการโหวต</Text>
          <TouchableOpacity style={styles.submitButton} onPress={() => navigation.goBack()}>
            <Text style={styles.submitButtonText}>กลับหน้าหลัก</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const options = [
    { text: pollData.option1, number: 1 },
    { text: pollData.option2, number: 2 },
    { text: pollData.option3, number: 3 }
  ].filter(opt => opt.text);

  if (hasVoted) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })} />
          <Text style={styles.headerTitle}>การโหวต</Text>
          <View style={{width: 40}} />
        </View>
        <View style={styles.successContent}>
          <MaterialIcons name="card-giftcard" size={100} color="#FF9800" />
          <Text style={styles.congratsText}>Congrats</Text>
          <Text style={styles.successSubText}>you have successfully completed the vote</Text>
          <Text style={styles.pollNameText}>{pollData.title}</Text>
          <Text style={styles.pointsText}>Earned 0 Points</Text>
          
          <TouchableOpacity style={styles.okButton} onPress={handleOK}>
            <Text style={styles.okButtonText}>กลับหน้าหลัก</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackButton />
        <Text style={styles.headerTitle}>การโหวต</Text>
        <View style={{width: 40}} />
      </View>
      <View style={styles.content}>
        <Text style={styles.pollTitle}>{pollData.title}</Text>

        <View style={styles.optionsContainer}>
          {options.map((option) => {
            const isSelected = selectedOption === option.number;
            return (
              <TouchableOpacity
                key={option.number}
                style={[styles.optionButton, isSelected && styles.selectedOption]}
                onPress={() => handleSelectOption(option.number)}
                activeOpacity={0.8}
              >
                <View style={styles.optionContent}>
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {option.text}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {hasVoted ? (
          <TouchableOpacity 
            style={[styles.submitButton, { backgroundColor: '#FF9800', marginTop: 10 }]}
            onPress={handleResetMyVote}
          >
            <Text style={styles.submitButtonText}>รีเซ็ตการโหวต</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.submitButton, isVoting && styles.submitButtonDisabled]}
            onPress={handleVote}
            disabled={isVoting}
          >
            <Text style={styles.submitButtonText}>{isVoting ? 'กำลังโหวต...' : 'ตกลง'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#fff', borderBottomLeftRadius: 20, borderBottomRightRadius: 20, elevation: 4 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#0000FF' },
  content: { flex: 1, padding: 20 },
  pollTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 30 },
  optionsContainer: { marginBottom: 30 },
  optionButton: { backgroundColor: '#fff', padding: 18, borderRadius: 15, marginBottom: 15, borderWidth: 2, borderColor: '#e0e0e0', elevation: 2 },
  selectedOption: { borderColor: '#007AFF', backgroundColor: '#e3f2fd' },
  optionContent: { flexDirection: 'row', alignItems: 'center' },
  radioOuter: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#ccc', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  radioOuterSelected: { borderColor: '#007AFF' },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#007AFF' },
  optionText: { fontSize: 18, color: '#333' },
  selectedOptionText: { color: '#007AFF', fontWeight: '600' },
  submitButton: { backgroundColor: '#007AFF', padding: 18, borderRadius: 15, alignItems: 'center', elevation: 4 },
  submitButtonDisabled: { backgroundColor: '#ccc' },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  congratsText: { fontSize: 28, fontWeight: 'bold', color: '#FF9800', marginTop: 20 },
  successSubText: { fontSize: 16, color: '#666', marginTop: 10 },
  pollNameText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 20 },
  pointsText: { fontSize: 16, fontWeight: 'bold', color: '#4CAF50', marginTop: 10 },
  okButton: { backgroundColor: '#FF9800', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 25, marginTop: 30, elevation: 4 },
  okButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
