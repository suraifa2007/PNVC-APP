// context/VotingContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ref, get, set, push, onValue, off, update, increment } from 'firebase/database';
import { realtimeDB } from '../firebase';

const VotingContext = createContext();

export function VotingContextProvider({ children }) {
  const [polls, setPolls] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [votingHistory, setVotingHistory] = useState([]);

  // Fetch all polls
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
        console.log('✅ Polls fetched:', pollsArray);
      } else {
        setPolls([]);
        console.log('ℹ️ No polls found');
      }
    } catch (error) {
      console.error('❌ Error fetching polls:', error);
      setPolls([]);
    }
  };

  // Fetch user's voting history
  const fetchVotingHistory = async (userId) => {
    try {
      const historyRef = ref(realtimeDB, `user_votes/${userId}`);
      const snapshot = await get(historyRef);
      
      if (snapshot.exists()) {
        const historyData = snapshot.val();
        const historyArray = historyData ? Object.values(historyData) : [];
        setVotingHistory(historyArray);
        console.log('✅ Voting history fetched:', historyArray);
      } else {
        setVotingHistory([]);
        console.log('ℹ️ No voting history found');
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

      // Get poll data
      const pollRef = ref(realtimeDB, `votes/${pollId}`);
      const pollSnapshot = await get(pollRef);
      
      if (!pollSnapshot.exists()) {
        throw new Error('Poll not found');
      }

      const pollData = pollSnapshot.val();
      
      // Update vote counts using atomic increment
      const updates = {};
      const countKey = `count${optionIndex + 1}`;
      updates[`votes/${pollId}/${countKey}`] = increment(1);
      updates[`user_votes/${userId}/${pollId}`] = `option${optionIndex + 1}`;

      await update(ref(realtimeDB), updates);

      // Update local state
      setUserVotes(prev => ({
        ...prev,
        [`${userId}_${pollId}`]: true
      }));

      console.log('✅ Vote cast successfully');
      
      return { success: true, voteData: { choice: `option${optionIndex + 1}` } };
    } catch (error) {
      console.error('❌ Error casting vote:', error);
      return { success: false, error: error.message };
    }
  };

  // Create a new poll (admin only)
  const createPoll = async (pollData, userData) => {
    try {
      // Validate admin permissions
      if (!userData || userData.role !== 'admin') {
        throw new Error('Admin access required to create polls');
      }

      const pollsRef = ref(realtimeDB, 'votes');
      const newPollRef = push(pollsRef);
      
      const pollWithDefaults = {
        title: pollData.title,
        description: pollData.description || '',
        option1: pollData.options[0]?.text || '',
        option2: pollData.options[1]?.text || '',
        option3: pollData.options[2]?.text || '',
        count1: 0,
        count2: 0,
        count3: 0,
        isActive: pollData.isActive !== false,
        createdAt: new Date().toISOString(),
        createdBy: pollData.createdBy
      };

      await set(newPollRef, pollWithDefaults);
      console.log('✅ Poll created successfully:', pollWithDefaults);
      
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
      console.log('✅ Poll updated successfully:', updatedPoll);
      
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
      console.log('✅ Poll deleted successfully:', pollId);
      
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
