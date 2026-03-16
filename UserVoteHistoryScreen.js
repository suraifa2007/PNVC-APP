import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  StatusBar,
  ActivityIndicator
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getDatabase, ref, onValue, get } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import app from '../firebase';
import { useUserAuth } from '../context/UserAuthContext';

export default function UserVoteHistoryScreen({ navigation }) {
  const [historyVotes, setHistoryVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useUserAuth();

  useEffect(() => {
    if (isAdmin()) {
      navigation.replace('AdminVoteList');
      return;
    }

    const db = getDatabase(app);
    const auth = getAuth(app);
    const userId = auth.currentUser?.uid;

    if (!userId) {
      setLoading(false);
      return;
    }

    const loadHistory = async () => {
      try {
        const votesRef = ref(db, 'votes');
        const votesSnapshot = await get(votesRef);
        const votesData = votesSnapshot.val() || {};

        const userVotesRef = ref(db, 'votes_record');
        const userVotesSnapshot = await get(userVotesRef);
        const allVotesData = userVotesSnapshot.val() || {};

        const votedPolls = [];
        
        Object.keys(allVotesData).forEach(pollId => {
          if (allVotesData[pollId] && allVotesData[pollId][userId]) {
            const voteData = allVotesData[pollId][userId];
            const pollData = votesData[pollId];
            
            if (pollData) {
              votedPolls.push({
                id: pollId,
                title: pollData.title,
                option: voteData.option,
                votedAt: voteData.votedAt,
                optionText: pollData[`option${voteData.option}`]
              });
            }
          }
        });

        votedPolls.sort((a, b) => new Date(b.votedAt) - new Date(a.votedAt));
        setHistoryVotes(votedPolls);
      } catch (error) {
        console.error('Error loading history:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [isAdmin]);

  const renderItem = ({ item, index }) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={styles.numberBadge}>
          <Text style={styles.numberText}>{index + 1}</Text>
        </View>
        <View style={styles.cardContent}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.optionText}>คุณเลือก: {item.optionText}</Text>
          <Text style={styles.date}>
            {new Date(item.votedAt).toLocaleDateString('th-TH')}
          </Text>
        </View>
      </View>
      <MaterialIcons name="check-circle" size={28} color="#4CAF50"/>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>ประวัติการโหวต</Text>
          <View style={{width: 40}} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000FF" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ประวัติการโหวต</Text>
        <View style={{width: 40}} />
      </View>

      <FlatList
        data={historyVotes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="history" size={64} color="#e0e0e0" />
            <Text style={styles.emptyText}>ยังไม่มีประวัติการโหวต</Text>
            <Text style={styles.emptySubtext}>การโหวตของคุณจะแสดงที่นี่</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0000FF',
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  numberBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  numberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0000FF',
  },
  cardContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  optionText: {
    fontSize: 14,
    color: '#0000FF',
    marginTop: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
});