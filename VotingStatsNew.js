// components/VotingStats.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useVoting } from '../context/VotingContext';
import { useUserAuth } from '../context/UserAuthContext';

function VotingStats({ refreshTrigger }) {
  const { polls, getPollResults, deletePoll, updatePoll } = useVoting();
  const { userData } = useUserAuth();
  const [loading, setLoading] = useState(false);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [pollResults, setPollResults] = useState(null);

  useEffect(() => {
    if (polls.length > 0 && !selectedPoll) {
      setSelectedPoll(polls[0]);
    }
  }, [polls, selectedPoll]);

  useEffect(() => {
    if (selectedPoll && userData?.role === 'admin') {
      fetchPollDetails(selectedPoll.id);
    }
  }, [selectedPoll, refreshTrigger, userData]);

  const fetchPollDetails = async (pollId) => {
    try {
      setLoading(true);
      const result = await getPollResults(pollId);
      if (result.success) {
        setPollResults(result.poll);
      } else {
        Alert.alert('Error', result.error || 'Failed to fetch poll results');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch poll results');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePoll = (pollId) => {
    Alert.alert(
      'Delete Poll',
      'Are you sure you want to delete this poll? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deletePoll(pollId);
            if (result.success) {
              Alert.alert('Success', 'Poll deleted successfully');
              if (selectedPoll?.id === pollId) {
                setSelectedPoll(polls.find(p => p.id !== pollId) || null);
              }
            } else {
              Alert.alert('Error', result.error || 'Failed to delete poll');
            }
          }
        }
      ]
    );
  };

  const handleTogglePollStatus = async (poll) => {
    const newStatus = !poll.isActive;
    const result = await updatePoll(poll.id, { isActive: newStatus });
    
    if (result.success) {
      Alert.alert(
        'Success',
        `Poll has been ${newStatus ? 'activated' : 'deactivated'} successfully`
      );
    } else {
      Alert.alert('Error', result.error || 'Failed to update poll status');
    }
  };

  const getVotePercentage = (votes, totalVotes) => {
    if (totalVotes === 0) return '0%';
    return `${((votes / totalVotes) * 100).toFixed(1)}%`;
  };

  const getMostPopularOption = (options) => {
    if (!options || options.length === 0) return null;
    return options.reduce((prev, current) => 
      (current.votes || 0) > (prev.votes || 0) ? current : prev
    );
  };

  if (userData?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <Text style={styles.accessDenied}>🚫 Admin Access Required</Text>
        <Text style={styles.accessDeniedText}>
          You need administrator privileges to view voting statistics.
        </Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading poll results...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📊 Voting Statistics</Text>

      {/* Poll Selection */}
      <ScrollView horizontal style={styles.pollsList} showsHorizontalScrollIndicator={false}>
        {polls.map((poll) => (
          <TouchableOpacity
            key={poll.id}
            style={[
              styles.pollTab,
              selectedPoll?.id === poll.id && styles.selectedPollTab
            ]}
            onPress={() => setSelectedPoll(poll)}
          >
            <Text style={[
              styles.pollTabText,
              selectedPoll?.id === poll.id && styles.selectedPollTabText
            ]}>
              {poll.title.substring(0, 20)}...
            </Text>
            <Text style={[
              styles.pollTabStatus,
              poll.isActive ? styles.activeStatus : styles.inactiveStatus
            ]}>
              {poll.isActive ? '🟢' : '🔴'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {pollResults && (
        <ScrollView style={styles.resultsContainer}>
          <View style={styles.pollHeader}>
            <Text style={styles.pollTitle}>{pollResults.title}</Text>
            <View style={styles.pollActions}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  pollResults.isActive ? styles.deactivateButton : styles.activateButton
                ]}
                onPress={() => handleTogglePollStatus(pollResults)}
              >
                <Text style={styles.actionButtonText}>
                  {pollResults.isActive ? 'Deactivate' : 'Activate'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeletePoll(pollResults.id)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>

          {pollResults.description && (
            <Text style={styles.pollDescription}>{pollResults.description}</Text>
          )}

          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>📈 Overall Statistics</Text>
            
            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Total Votes:</Text>
              <Text style={styles.statsValue}>{pollResults.totalVotes || 0}</Text>
            </View>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Total Options:</Text>
              <Text style={styles.statsValue}>{pollResults.options?.length || 0}</Text>
            </View>

            <View style={styles.statsRow}>
              <Text style={styles.statsLabel}>Status:</Text>
              <Text style={[
                styles.statsValue,
                pollResults.isActive ? styles.activeText : styles.inactiveText
              ]}>
                {pollResults.isActive ? 'Active' : 'Inactive'}
              </Text>
            </View>

            {pollResults.createdAt && (
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Created:</Text>
                <Text style={styles.statsValue}>
                  {new Date(pollResults.createdAt).toLocaleDateString()}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.optionsCard}>
            <Text style={styles.optionsTitle}>📊 Voting Results</Text>
            
            {pollResults.options?.map((option, index) => {
              const votes = option.votes || 0;
              const percentage = getVotePercentage(votes, pollResults.totalVotes || 0);
              const isMostPopular = getMostPopularOption(pollResults.options)?.text === option.text;
              
              return (
                <View key={index} style={styles.optionResult}>
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionText}>{option.text}</Text>
                    {isMostPopular && (
                      <Text style={styles.mostPopularBadge}>👑 Most Popular</Text>
                    )}
                  </View>
                  
                  <View style={styles.voteBar}>
                    <View style={[
                      styles.voteProgress,
                      { width: percentage }
                    ]} />
                  </View>
                  
                  <View style={styles.voteDetails}>
                    <Text style={styles.voteCount}>{votes} votes</Text>
                    <Text style={styles.votePercentage}>{percentage}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  accessDenied: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc3545',
    textAlign: 'center',
    marginTop: 50,
  },
  accessDeniedText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  pollsList: {
    marginBottom: 20,
  },
  pollTab: {
    backgroundColor: '#fff',
    padding: 12,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e4e8',
    minWidth: 120,
    alignItems: 'center',
  },
  selectedPollTab: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  pollTabText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  selectedPollTabText: {
    color: '#fff',
  },
  pollTabStatus: {
    fontSize: 16,
    marginTop: 5,
  },
  activeStatus: {
    color: '#4caf50',
  },
  inactiveStatus: {
    color: '#f44336',
  },
  resultsContainer: {
    flex: 1,
  },
  pollHeader: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  pollActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  activateButton: {
    backgroundColor: '#4caf50',
  },
  deactivateButton: {
    backgroundColor: '#ff9800',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    padding: 8,
    borderRadius: 6,
    minWidth: 60,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pollDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  statsCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statsLabel: {
    fontSize: 14,
    color: '#666',
  },
  statsValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  activeText: {
    color: '#4caf50',
  },
  inactiveText: {
    color: '#f44336',
  },
  optionsCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  optionResult: {
    marginBottom: 15,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  mostPopularBadge: {
    fontSize: 12,
    color: '#ffc107',
    fontWeight: 'bold',
  },
  voteBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 5,
  },
  voteProgress: {
    height: '100%',
    backgroundColor: '#4A90E2',
    borderRadius: 4,
  },
  voteDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voteCount: {
    fontSize: 12,
    color: '#666',
  },
  votePercentage: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
});

export default VotingStats;
