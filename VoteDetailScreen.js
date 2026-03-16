import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  ScrollView,
  Modal,
} from 'react-native';
import { getDatabase, ref, onValue, off, get, update, increment } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import app from '../firebase';

export default function VoteDetailScreen({ navigation, route }) {
  const [poll, setPoll] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [userVote, setUserVote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const { pollId } = route.params;
  const auth = getAuth(app);
  const database = getDatabase(app);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please login to vote');
      navigation.replace('Login');
      return;
    }

    if (!pollId) {
      Alert.alert('Error', 'Poll not found');
      navigation.goBack();
      return;
    }

    fetchPollData();
    checkUserVote();

    return () => {
      // Cleanup listeners
      off(ref(database, `votes/${pollId}`));
    };
  }, [pollId, user]);

  const fetchPollData = () => {
    const pollRef = ref(database, `votes/${pollId}`);
    
    const unsubscribe = onValue(pollRef, (snapshot) => {
      try {
        if (snapshot.exists()) {
          const pollData = snapshot.val();
          setPoll(pollData);
        } else {
          Alert.alert('Error', 'Poll not found');
          navigation.goBack();
        }
        setLoading(false);
      } catch (error) {
        console.error('Error processing poll data:', error);
        Alert.alert('Error', 'Failed to load poll data');
        setLoading(false);
      }
    }, (error) => {
      console.error('Error fetching poll:', error);
      Alert.alert('Error', 'Failed to load poll');
      setLoading(false);
    });

    return unsubscribe;
  };

  const checkUserVote = async () => {
    if (!user) return;

    try {
      const userVoteRef = ref(database, `user_votes/${user.uid}/${pollId}`);
      const snapshot = await get(userVoteRef);
      
      if (snapshot.exists()) {
        const voteData = snapshot.val();
        setHasVoted(true);
        setUserVote(voteData);
        setSelectedOption(voteData);
      }
    } catch (error) {
      console.error('Error checking user vote:', error);
    }
  };

  const handleVote = async () => {
    if (!selectedOption || !poll || hasVoted || submitting) {
      return;
    }

    // Double-check if user has already voted
    try {
      const userVoteRef = ref(database, `user_votes/${user.uid}/${pollId}`);
      const snapshot = await get(userVoteRef);
      
      if (snapshot.exists()) {
        Alert.alert('Already Voted', 'You have already voted in this poll');
        setHasVoted(true);
        setUserVote(snapshot.val());
        setSelectedOption(snapshot.val());
        return;
      }
    } catch (error) {
      console.error('Error checking vote status:', error);
      Alert.alert('Error', 'Failed to verify vote status');
      return;
    }

    setSubmitting(true);

    try {
      // Atomic update to prevent race conditions
      const updates = {};
      const countKey = selectedOption.replace('option', 'count');
      
      // Increment vote count
      updates[`votes/${pollId}/${countKey}`] = increment(1);
      
      // Record user's vote
      updates[`user_votes/${user.uid}/${pollId}`] = selectedOption;

      await update(ref(database), updates);
      
      // Update local state
      setHasVoted(true);
      setUserVote(selectedOption);
      
      // Show success modal
      setModalVisible(true);
      
      console.log('Vote cast successfully:', selectedOption);
      
    } catch (error) {
      console.error('Error casting vote:', error);
      Alert.alert('Error', 'Failed to cast vote. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getTotalVotes = () => {
    if (!poll) return 0;
    return (poll.count1 || 0) + (poll.count2 || 0) + (poll.count3 || 0);
  };

  const getVotePercentage = (count) => {
    const total = getTotalVotes();
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  const getOptionText = (optionKey) => {
    if (!poll) return '';
    return poll[optionKey] || '';
  };

  const getOptionCount = (optionKey) => {
    if (!poll) return 0;
    const countKey = optionKey.replace('option', 'count');
    return poll[countKey] || 0;
  };

  const renderOption = (optionKey, index) => {
    const optionText = getOptionText(optionKey);
    if (!optionText) return null;

    const isSelected = selectedOption === optionKey;
    const isUserChoice = userVote === optionKey;
    const count = getOptionCount(optionKey);
    const percentage = getVotePercentage(count);

    return (
      <TouchableOpacity
        key={optionKey}
        style={[
          styles.optionContainer,
          isSelected && styles.selectedOption,
          hasVoted && !isSelected && styles.disabledOption,
          isUserChoice && styles.userChoiceOption,
        ]}
        onPress={() => !hasVoted && setSelectedOption(optionKey)}
        disabled={hasVoted}
        activeOpacity={0.8}
      >
        <View style={styles.optionContent}>
          <View style={styles.optionLeft}>
            <View style={[
              styles.radioButton,
              isSelected && styles.radioButtonSelected,
              isUserChoice && styles.radioButtonUserChoice
            ]}>
              {isSelected && <View style={styles.radioButtonInner} />}
            </View>
            <Text style={[
              styles.optionText,
              isSelected && styles.optionTextSelected,
              hasVoted && !isSelected && styles.optionTextDisabled
            ]}>
              {optionText}
            </Text>
          </View>
          
          <View style={styles.optionRight}>
            <Text style={[
              styles.voteCount,
              isSelected && styles.voteCountSelected
            ]}>
              {count} votes
            </Text>
            <Text style={styles.votePercentage}>
              {percentage}%
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                isSelected && styles.progressFillSelected,
                isUserChoice && styles.progressFillUserChoice,
                { width: `${percentage}%` }
              ]} 
            />
          </View>
        </View>

        {isUserChoice && (
          <View style={styles.userChoiceBadge}>
            <Text style={styles.userChoiceBadgeText}>Your Choice</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading poll...</Text>
      </View>
    );
  }

  if (!poll) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <Text style={styles.errorText}>Poll not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vote</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Poll Info */}
        <View style={styles.pollInfo}>
          <Text style={styles.pollTitle}>{poll.title}</Text>
          {poll.description && (
            <Text style={styles.pollDescription}>{poll.description}</Text>
          )}
          <Text style={styles.pollMeta}>
            Total votes: {getTotalVotes()}
            {hasVoted && ' • You voted'}
          </Text>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.optionsTitle}>
            {hasVoted ? 'Results' : 'Select an option'}
          </Text>
          
          {renderOption('option1', 1)}
          {renderOption('option2', 2)}
          {renderOption('option3', 3)}
        </View>

        {/* Vote Button */}
        {!hasVoted && (
          <TouchableOpacity
            style={[
              styles.voteButton,
              (!selectedOption || submitting) && styles.voteButtonDisabled
            ]}
            onPress={handleVote}
            disabled={!selectedOption || submitting}
          >
            {submitting ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <Text style={styles.voteButtonText}>Cast Vote</Text>
            )}
          </TouchableOpacity>
        )}

        {hasVoted && (
          <View style={styles.votedMessage}>
            <Text style={styles.votedMessageText}>
              You have voted in this poll
            </Text>
            <TouchableOpacity
              style={styles.viewResultsButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.viewResultsButtonText}>Back to Polls</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Success Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Text style={styles.modalIconText}>✓</Text>
            </View>
            <Text style={styles.modalTitle}>Vote Cast!</Text>
            <Text style={styles.modalMessage}>
              Your vote has been recorded successfully
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => {
                setModalVisible(false);
                navigation.goBack();
              }}
            >
              <Text style={styles.modalButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  backText: {
    color: '#4A90E2',
    fontSize: 16,
  },
  placeholder: {
    width: 50,
  },
  backButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  pollInfo: {
    marginBottom: 30,
  },
  pollTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  pollDescription: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 15,
  },
  pollMeta: {
    fontSize: 14,
    color: '#999',
  },
  optionsContainer: {
    marginBottom: 30,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  optionContainer: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
    borderColor: '#4A90E2',
  },
  disabledOption: {
    opacity: 0.6,
  },
  userChoiceOption: {
    backgroundColor: '#e8f5e9',
    borderColor: '#4caf50',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ccc',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#4A90E2',
  },
  radioButtonUserChoice: {
    borderColor: '#4caf50',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4A90E2',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  optionTextSelected: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  optionTextDisabled: {
    color: '#999',
  },
  optionRight: {
    alignItems: 'flex-end',
  },
  voteCount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  voteCountSelected: {
    color: '#4A90E2',
  },
  votePercentage: {
    fontSize: 12,
    color: '#666',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#ccc',
    borderRadius: 3,
  },
  progressFillSelected: {
    backgroundColor: '#4A90E2',
  },
  progressFillUserChoice: {
    backgroundColor: '#4caf50',
  },
  userChoiceBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#4caf50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  userChoiceBadgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  voteButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  voteButtonDisabled: {
    backgroundColor: '#ccc',
    elevation: 0,
    shadowOpacity: 0,
  },
  voteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  votedMessage: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  votedMessageText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  viewResultsButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  viewResultsButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    margin: 20,
  },
  modalIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4caf50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalIconText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
