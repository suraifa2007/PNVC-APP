// context/VotingContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ref, get, set, push, onValue, off } from 'firebase/database';
import { realtimeDB } from '../firebase';

const VotingContext = createContext();

export function VotingContextProvider({ children }) {
  const [polls, setPolls] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [votingHistory, setVotingHistory] = useState([]);

  // Fetch all polls from /votes
  const fetchPolls = async () => {
    try {
      const pollsRef = ref(realtimeDB, 'votes');
      const snapshot = await get(pollsRef);
      
      if (snapshot.exists()) {
        const pollsData = snapshot.val();
        const pollsArray = Object.keys(pollsData).map(key => ({
          id: key,
          ...pollsData[key]
        }));
        setPolls(pollsArray);
        console.log('✅ Polls fetched from /votes:', pollsArray);
      } else {
        setPolls([]);
        console.log('ℹ️ No polls found in /votes');
      }
    } catch (error) {
      console.error('❌ Error fetching polls:', error);
      setPolls([]);
    }
  };

  // Fetch user's voting history from /user_votes
  const fetchVotingHistory = async (userId) => {
    try {
      const historyRef = ref(realtimeDB, `user_votes/${userId}`);
      const snapshot = await get(historyRef);
      
      if (snapshot.exists()) {
        const historyData = snapshot.val();
        const historyArray = historyData ? Object.values(historyData) : [];
        setVotingHistory(historyArray);
        console.log('✅ Voting history fetched from /user_votes:', historyArray);
      } else {
        setVotingHistory([]);
        console.log('ℹ️ No voting history found in /user_votes');
      }
    } catch (error) {
      console.error('❌ Error fetching voting history:', error);
      setVotingHistory([]);
    }
  };

  // Check if user has voted on a specific poll
  const hasUserVoted = (userId, pollId) => {
    return userVotes[`${userId}_${pollId}`] || false;
  };

  // Cast a vote
  const castVote = async (userId, pollId, optionIndex) => {
    try {
      // Check if user has already voted
      if (hasUserVoted(userId, pollId)) {
        throw new Error('You have already voted in this poll');
      }

      // Get poll data from /votes
      const pollRef = ref(realtimeDB, `votes/${pollId}`);
      const pollSnapshot = await get(pollRef);
      
      if (!pollSnapshot.exists()) {
        throw new Error('Poll not found');
      }

      const pollData = pollSnapshot.val();
      
      // Update poll votes
      const updatedOptions = pollData.options.map((option, index) => {
        if (index === optionIndex) {
          return {
            ...option,
            votes: (option.votes || 0) + 1
          };
        }
        return option;
      });

      const totalVotes = updatedOptions.reduce((sum, option) => sum + option.votes, 0);

      // Update poll in /votes
      await set(ref(realtimeDB, `votes/${pollId}`), {
        ...pollData,
        options: updatedOptions,
        totalVotes: totalVotes,
        updatedAt: new Date().toISOString()
      });

      // Record user's vote in /user_votes
      const voteData = {
        pollId: pollId,
        pollTitle: pollData.title,
        selectedOption: updatedOptions[optionIndex],
        voteTimestamp: new Date().toISOString(),
        optionIndex: optionIndex
      };

      // Add to user's voting history
      const userVoteRef = ref(realtimeDB, `user_votes/${userId}/${pollId}`);
      await set(userVoteRef, voteData);

      // Add to voting history list
      const historyRef = ref(realtimeDB, `user_votes/${userId}/history`);
      await push(historyRef, voteData);

      // Update local state
      setUserVotes(prev => ({
        ...prev,
        [`${userId}_${pollId}`]: true
      }));

      console.log('✅ Vote cast successfully:', voteData);
      
      return { success: true, voteData };
    } catch (error) {
      console.error('❌ Error casting vote:', error);
      return { success: false, error: error.message };
    }
  };

  // Create a new poll (admin only)
  const createPoll = async (pollData) => {
    try {
      const pollsRef = ref(realtimeDB, 'votes');
      const newPollRef = push(pollsRef);
      
      const pollWithDefaults = {
        title: pollData.title,
        description: pollData.description || '',
        options: pollData.options.map(option => ({
          text: option.text,
          votes: 0
        })),
        totalVotes: 0,
        isActive: pollData.isActive !== false,
        createdAt: new Date().toISOString(),
        createdBy: pollData.createdBy,
        updatedAt: new Date().toISOString()
      };

      await set(newPollRef, pollWithDefaults);
      console.log('✅ Poll created successfully in /votes:', pollWithDefaults);
      
      // Refresh polls list
      await fetchPolls();
      
      return { success: true, pollId: newPollRef.key };
    } catch (error) {
      console.error('❌ Error creating poll:', error);
      return { success: false, error: error.message };
    }
  };

  // Update a poll (admin only)
  const updatePoll = async (pollId, updateData) => {
    try {
      const pollRef = ref(realtimeDB, `votes/${pollId}`);
      const snapshot = await get(pollRef);
      
      if (!snapshot.exists()) {
        throw new Error('Poll not found');
      }

      const currentPoll = snapshot.val();
      const updatedPoll = {
        ...currentPoll,
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      await set(pollRef, updatedPoll);
      console.log('✅ Poll updated successfully in /votes:', updatedPoll);
      
      // Refresh polls list
      await fetchPolls();
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error updating poll:', error);
      return { success: false, error: error.message };
    }
  };

  // Delete a poll (admin only)
  const deletePoll = async (pollId) => {
    try {
      await set(ref(realtimeDB, `votes/${pollId}`), null);
      console.log('✅ Poll deleted successfully from /votes:', pollId);
      
      // Refresh polls list
      await fetchPolls();
      
      return { success: true };
    } catch (error) {
      console.error('❌ Error deleting poll:', error);
      return { success: false, error: error.message };
    }
  };

  // Get poll results (admin only)
  const getPollResults = async (pollId) => {
    try {
      const pollRef = ref(realtimeDB, `votes/${pollId}`);
      const snapshot = await get(pollRef);
      
      if (!snapshot.exists()) {
        throw new Error('Poll not found');
      }

      const pollData = snapshot.val();
      return {
        success: true,
        poll: pollData,
        totalVotes: pollData.totalVotes || 0
      };
    } catch (error) {
      console.error('❌ Error getting poll results:', error);
      return { success: false, error: error.message };
    }
  };

  // Initialize context
  useEffect(() => {
    fetchPolls();
    setLoading(false);
  }, []);

  const value = {
    polls,
    userVotes,
    votingHistory,
    loading,
    fetchPolls,
    fetchVotingHistory,
    hasUserVoted,
    castVote,
    createPoll,
    updatePoll,
    deletePoll,
    getPollResults
  };

  return (
    <VotingContext.Provider value={value}>
      {children}
    </VotingContext.Provider>
  );
}

export function useVoting() {
  const context = useContext(VotingContext);
  if (context === undefined) {
    throw new Error('useVoting must be used within a VotingContextProvider');
  }
  return context;
}
