// components/VotingStats.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { ref, get } from 'firebase/database';
import { db, realtimeDB } from '../firebase';

const VotingStats = ({ refreshTrigger }) => {
  const [stats, setStats] = useState({
    totalVotes: 0,
    activePolls: 0,
    totalUsers: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      
      // Fetch total votes from Firestore
      const votesCollection = collection(db, 'votes');
      const votesSnapshot = await getDocs(votesCollection);
      const totalVotes = votesSnapshot.size;

      // Fetch active polls
      const pollsCollection = collection(db, 'polls');
      const activePollsQuery = query(pollsCollection, where('status', '==', 'active'));
      const activePollsSnapshot = await getDocs(activePollsQuery);
      const activePolls = activePollsSnapshot.size;

      // Fetch total users
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const totalUsers = usersSnapshot.size;

      // Fetch recent activity from Realtime Database
      const activityRef = ref(realtimeDB, 'activity');
      const activitySnapshot = await get(activityRef);
      let recentActivity = [];
      
      if (activitySnapshot.exists()) {
        const activityData = activitySnapshot.val();
        recentActivity = Object.entries(activityData)
          .map(([key, value]) => ({ id: key, ...value }))
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 10);
      }

      setStats({
        totalVotes,
        activePolls,
        totalUsers,
        recentActivity
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, color }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#dc3545" />
        <Text style={styles.loadingText}>Loading statistics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Voting Statistics</Text>
      
      <View style={styles.statsGrid}>
        <StatCard title="Total Votes" value={stats.totalVotes} color="#2196F3" />
        <StatCard title="Active Polls" value={stats.activePolls} color="#4CAF50" />
        <StatCard title="Total Users" value={stats.totalUsers} color="#FF9800" />
      </View>

      <View style={styles.activityContainer}>
        <Text style={styles.activityTitle}>Recent Activity</Text>
        <ScrollView style={styles.activityList}>
          {stats.recentActivity.length > 0 ? (
            stats.recentActivity.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <Text style={styles.activityUser}>{activity.userEmail || 'Anonymous'}</Text>
                <Text style={styles.activityAction}>{activity.action}</Text>
                <Text style={styles.activityTime}>
                  {new Date(activity.timestamp).toLocaleString()}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent activity</Text>
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 8,
    borderLeftWidth: 4,
    elevation: 2,
    alignItems: 'center'
  },
  statTitle: { fontSize: 12, color: '#666', marginBottom: 5 },
  statValue: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  activityContainer: { flex: 1 },
  activityTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  activityList: { flex: 1 },
  activityItem: {
    backgroundColor: '#fff',
    padding: 10,
    marginBottom: 8,
    borderRadius: 5,
    borderLeftWidth: 3,
    borderLeftColor: '#dc3545'
  },
  activityUser: { fontSize: 12, fontWeight: 'bold', color: '#333' },
  activityAction: { fontSize: 14, color: '#666', marginTop: 2 },
  activityTime: { fontSize: 10, color: '#999', marginTop: 2 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#666' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 20 }
});

export default VotingStats;
