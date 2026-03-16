// screens/VoteScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUserAuth } from '../context/UserAuthContext';
import { useVoting } from '../context/VotingContext';

function VoteScreen() {
  const navigation = useNavigation();
  const { user, userData } = useUserAuth();
  const { polls, castVote, hasUserVoted, loading, fetchVotingHistory } = useVoting();
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [voting, setVoting] = useState(false);
  const [userVoteStatus, setUserVoteStatus] = useState({}); // Track vote status for each poll

  useEffect(() => {
    if (polls.length > 0 && !selectedPoll) {
      setSelectedPoll(polls[0]);
    }
  }, [polls, selectedPoll]);

  useEffect(() => {
    if (user) {
      fetchVotingHistory(user.uid);
    }
  }, [user, fetchVotingHistory]);

  // Check vote status for selected poll
  useEffect(() => {
    if (selectedPoll && user) {
      checkVoteStatus(user.uid, selectedPoll.id);
    }
  }, [selectedPoll, user]);

  const checkVoteStatus = async (userId, pollId) => {
    try {
      const hasVoted = await hasUserVoted(userId, pollId);
      setUserVoteStatus(prev => ({
        ...prev,
        [`${userId}_${pollId}`]: hasVoted
      }));
    } catch (error) {
      console.error('Error checking vote status:', error);
    }
  };

  const handleVote = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to vote in polls.');
      navigation.navigate('Login');
      return;
    }

    if (!selectedPoll || selectedOption === null) {
      Alert.alert('Selection Required', 'Please select a poll option before voting.');
      return;
    }

    try {
      setVoting(true);
      
      console.log(`🔍 Checking if user ${user.uid} has voted in poll ${selectedPoll.id}...`);
      
      const result = await castVote(user.uid, selectedPoll.id, selectedOption);
      
      if (result.success) {
        // Update local vote status
        setUserVoteStatus(prev => ({
          ...prev,
          [`${user.uid}_${selectedPoll.id}`]: true
        }));
        
        Alert.alert(
          'Vote Successful',
          'Your vote has been recorded successfully!',
          [
            { text: 'OK', onPress: () => setSelectedOption(null) }
          ]
        );
      } else {
        Alert.alert('Vote Failed', result.error || 'An error occurred while voting.');
      }
    } catch (error) {
      Alert.alert('Vote Failed', error.message || 'An error occurred while voting.');
    } finally {
      setVoting(false);
    }
  };

  const canVote = () => {
    const userHasVoted = userVoteStatus[`${user?.uid}_${selectedPoll?.id}`];
    return user && selectedPoll && !userHasVoted;
  };

  const getVotePercentage = (votes, totalVotes) => {
    if (totalVotes === 0) return '0%';
    return `${((votes / totalVotes) * 100).toFixed(1)}%`;
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Loading polls...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Voting Polls</Text>
        <Text style={styles.headerSubtitle}>
          {user ? `Welcome, ${user.email}` : 'Please login to vote'}
        </Text>
      </View>

      <ScrollView style={styles.pollsContainer}>
        {polls.map((poll, index) => {
          const userHasVoted = user ? userVoteStatus[`${user.uid}_${poll.id}`] : false;
          const isActive = poll.isActive !== false;
          
          return (
            <TouchableOpacity
              key={poll.id}
              style={[
                styles.pollCard,
                selectedPoll?.id === poll.id && styles.selectedPollCard,
                !isActive && styles.inactivePollCard
              ]}
              onPress={async () => {
                if (isActive) {
                  setSelectedPoll(poll);
                  setSelectedOption(null);
                  // Check vote status when poll is selected
                  if (user) {
                    await checkVoteStatus(user.uid, poll.id);
                  }
                } else {
                  Alert.alert('Poll Closed', 'This poll is no longer active.');
                }
              }}
            >
              <View style={styles.pollHeader}>
                <Text style={styles.pollTitle}>{poll.title}</Text>
                <View style={styles.pollStatus}>
                  {isActive ? (
                    <Text style={styles.activeStatus}>🟢 Active</Text>
                  ) : (
                    <Text style={styles.inactiveStatus}>🔴 Closed</Text>
                  )}
                </View>
              </View>

              {poll.description && (
                <Text style={styles.pollDescription}>{poll.description}</Text>
              )}

              <View style={styles.optionsContainer}>
                {poll.options.map((option, optionIndex) => {
                  const isSelected = selectedPoll?.id === poll.id && selectedOption === optionIndex;
                  const votes = option.votes || 0;
                  const percentage = getVotePercentage(votes, poll.totalVotes || 0);
                  
                  return (
                    <TouchableOpacity
                      key={optionIndex}
                      style={[
                        styles.optionButton,
                        isSelected && styles.selectedOption,
                        userHasVoted && styles.disabledOption
                      ]}
                      onPress={() => {
                        if (!userHasVoted && isActive) {
                          setSelectedOption(optionIndex);
                        }
                      }}
                      disabled={userHasVoted || !isActive}
                    >
                      <View style={styles.optionContent}>
                        <Text style={[
                          styles.optionText,
                          isSelected && styles.selectedOptionText
                        ]}>
                          {option.text}
                        </Text>
                        
                        {(userHasVoted || !isActive) && (
                          <View style={styles.voteInfo}>
                            <Text style={styles.voteCount}>{votes} votes</Text>
                            <Text style={styles.votePercentage}>({percentage})</Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {userHasVoted && (
                <View style={styles.votedIndicator}>
                  <Text style={styles.votedText}>✅ You have voted in this poll</Text>
                  <Text style={styles.votedSubText}>
                    Vote recorded at: {new Date().toLocaleString()}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {selectedPoll && (
        <View style={styles.voteButtonContainer}>
          <TouchableOpacity
            style={[
              styles.voteButton,
              (!canVote() || voting) && styles.disabledVoteButton
            ]}
            onPress={handleVote}
            disabled={!canVote() || voting}
          >
            {voting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.voteButtonText}>
                {canVote() ? 'Cast Your Vote' : 'Cannot Vote'}
              </Text>
            )}
          </TouchableOpacity>
          
          {user && userVoteStatus[`${user.uid}_${selectedPoll.id}`] && (
            <Text style={styles.voteStatusText}>
              📋 Your vote has been recorded and cannot be changed
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
  header: {
    backgroundColor: '#4A90E2',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e3f2fd',
  },
  pollsContainer: {
    flex: 1,
    padding: 15,
  },
  pollCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#e1e4e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedPollCard: {
    borderColor: '#4A90E2',
    borderWidth: 2,
    shadowColor: '#4A90E2',
    shadowOpacity: 0.2,
  },
  inactivePollCard: {
    opacity: 0.6,
    backgroundColor: '#f5f5f5',
  },
  pollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  pollStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  activeStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  inactiveStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#f44336',
  },
  pollDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  optionsContainer: {
    gap: 10,
  },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    borderWidth: 1,
    borderColor: '#e1e4e8',
    alignItems: 'flex-start',
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
    borderColor: '#4A90E2',
  },
  disabledOption: {
    opacity: 0.6,
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  selectedOptionText: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  voteInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  voteCount: {
    fontSize: 12,
    color: '#666',
    fontWeight: 'bold',
  },
  votePercentage: {
    fontSize: 12,
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  votedIndicator: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#e8f5e8',
    borderRadius: 8,
    alignItems: 'center',
  },
  votedText: {
    fontSize: 14,
    color: '#2e7d32',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  votedSubText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  voteButtonContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
  },
  voteButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 10,
  },
  disabledVoteButton: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  voteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  voteStatusText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default VoteScreen;
