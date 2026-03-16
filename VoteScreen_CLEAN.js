import React, { useEffect, useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from "react-native";

import { MaterialIcons } from "@expo/vector-icons";
import { ref, onValue, off } from "firebase/database";
import { realtimeDB, auth } from "../firebase";

export default function VoteScreen({ navigation }) {
  const [votes, setVotes] = useState([]);
  const [userVotedMap, setUserVotedMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const userId = auth.currentUser?.uid;

  // ================= LOAD DATA =================
  const loadData = useCallback(async () => {
    if (!userId) {
      setError("Please login to view polls");
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
      // Load votes
      const voteRef = ref(realtimeDB, "votes");
      
      const unsubVotes = onValue(voteRef, (snapshot) => {
        try {
          const data = snapshot.val() || {};
          const list = Object.keys(data)
            .map((key) => ({
              id: key,
              ...data[key],
            }))
            .filter(item => item && item.id) // Filter out invalid items
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

          setVotes(list);
        } catch (error) {
          console.error("Error processing votes data:", error);
          setError("Failed to process poll data");
        }
      }, (error) => {
        console.error("Error loading votes:", error);
        setError("Failed to load polls");
      });

      // Load user votes
      const userVoteRef = ref(realtimeDB, `user_votes/${userId}`);
      
      const unsubUserVotes = onValue(userVoteRef, (snapshot) => {
        try {
          const data = snapshot.val() || {};
          setUserVotedMap(data);
        } catch (error) {
          console.error("Error processing user votes:", error);
        }
      }, (error) => {
        console.error("Error loading user votes:", error);
      });

      setLoading(false);
      setRefreshing(false);

      // Return cleanup function
      return () => {
        off(voteRef);
        off(userVoteRef);
      };

    } catch (error) {
      console.error("Error setting up listeners:", error);
      setError("Failed to initialize voting system");
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    const cleanup = loadData();
    return cleanup;
  }, [loadData]);

  // ================= REFRESH =================
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  // ================= NAVIGATION =================
  const navigateToDetail = useCallback((voteId) => {
    if (!voteId) {
      Alert.alert("Error", "Invalid poll ID");
      return;
    }
    navigation.navigate("VoteDetail", { id: voteId });
  }, [navigation]);

  // ================= RENDER ITEM =================
  const renderVoteItem = useCallback(({ item }) => {
    if (!item || !item.id) return null;

    const hasVoted = userVotedMap[item.id] !== undefined;
    const totalVotes = (item.count1 || 0) + (item.count2 || 0) + (item.count3 || 0);

    return (
      <TouchableOpacity
        style={styles.voteItem}
        onPress={() => navigateToDetail(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.voteHeader}>
          <Text style={styles.voteTitle}>{item.title || "Untitled Poll"}</Text>
          <View style={styles.voteStatus}>
            <MaterialIcons 
              name={hasVoted ? "check-circle" : "how-to-vote"} 
              size={20} 
              color={hasVoted ? "#4CAF50" : "#FF9800"} 
            />
          </View>
        </View>

        {item.description && (
          <Text style={styles.voteDescription}>{item.description}</Text>
        )}

        <View style={styles.voteOptions}>
          {item.option1 && (
            <View style={styles.optionRow}>
              <Text style={styles.optionText}>{item.option1}</Text>
              <Text style={styles.optionCount}>{item.count1 || 0}</Text>
            </View>
          )}
          {item.option2 && (
            <View style={styles.optionRow}>
              <Text style={styles.optionText}>{item.option2}</Text>
              <Text style={styles.optionCount}>{item.count2 || 0}</Text>
            </View>
          )}
          {item.option3 && (
            <View style={styles.optionRow}>
              <Text style={styles.optionText}>{item.option3}</Text>
              <Text style={styles.optionCount}>{item.count3 || 0}</Text>
            </View>
          )}
        </View>

        <View style={styles.voteFooter}>
          <Text style={styles.totalVotes}>Total: {totalVotes} votes</Text>
          <Text style={styles.voteStatusText}>
            {hasVoted ? "Voted" : "Not voted"}
          </Text>
        </View>
      </TouchableOpacity>
    );
  }, [userVotedMap, navigateToDetail]);

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading polls...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ================= ERROR STATE =================
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <View style={styles.errorContainer}>
          <MaterialIcons name="error" size={48} color="#FF5252" />
          <Text style={styles.errorTitle}>Error</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ================= MAIN RENDER =================
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Voting System</Text>
        <Text style={styles.headerSubtitle}>Cast your vote on active polls</Text>
      </View>

      <FlatList
        data={votes}
        renderItem={renderVoteItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#007AFF"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="how-to-vote" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No polls available</Text>
            <Text style={styles.emptySubtext}>Check back later for new polls</Text>
          </View>
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

// ================= STYLES =================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    marginBottom: 5,
  },
  errorText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  header: {
    backgroundColor: "#007AFF",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#e3f2fd",
  },
  listContainer: {
    padding: 16,
  },
  voteItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  voteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  voteTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
    marginRight: 10,
  },
  voteStatus: {
    padding: 4,
  },
  voteDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
    lineHeight: 20,
  },
  voteOptions: {
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  optionText: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  optionCount: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#007AFF",
  },
  voteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  totalVotes: {
    fontSize: 12,
    color: "#666",
  },
  voteStatusText: {
    fontSize: 12,
    color: "#007AFF",
    fontWeight: "bold",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 10,
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
  },
});
