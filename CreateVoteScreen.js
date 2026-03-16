import React, { useState, useCallback } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  StatusBar,
} from "react-native";

import { MaterialIcons } from "@expo/vector-icons";
import { ref, push, set, serverTimestamp } from "firebase/database";
import { realtimeDB, auth } from "../firebase";

export default function CreateVoteScreen({ navigation }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const user = auth.currentUser;

  // ================= VALIDATION =================
  const validatePoll = useCallback(() => {
    if (!title.trim()) {
      setError("Poll title is required");
      return false;
    }

    if (title.trim().length < 3) {
      setError("Poll title must be at least 3 characters");
      return false;
    }

    if (title.trim().length > 200) {
      setError("Poll title must be less than 200 characters");
      return false;
    }

    const validOptions = options.filter(option => option.trim().length > 0);
    if (validOptions.length < 2) {
      setError("At least 2 valid options are required");
      return false;
    }

    if (validOptions.length > 10) {
      setError("Maximum 10 options allowed");
      return false;
    }

    // Check for duplicate options
    const uniqueOptions = [...new Set(validOptions.map(opt => opt.trim().toLowerCase()))];
    if (uniqueOptions.length !== validOptions.length) {
      setError("Duplicate options are not allowed");
      return false;
    }

    return true;
  }, [title, options]);

  // ================= OPTION MANAGEMENT =================
  const addOption = useCallback(() => {
    if (options.length < 10) {
      setOptions([...options, ""]);
    } else {
      Alert.alert("Limit Reached", "Maximum 10 options allowed");
    }
  }, [options]);

  const removeOption = useCallback((index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
    } else {
      Alert.alert("Minimum Required", "At least 2 options are required");
    }
  }, [options]);

  const updateOption = useCallback((index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  }, [options]);

  // ================= CREATE POLL =================
  const createPoll = useCallback(async () => {
    if (!validatePoll()) {
      return;
    }

    if (!user) {
      setError("You must be logged in to create polls");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const pollsRef = ref(realtimeDB, "votes");
      const newPollRef = push(pollsRef);
      
      const validOptions = options.filter(option => option.trim().length > 0);
      
      const pollData = {
        title: title.trim(),
        description: description.trim(),
        option1: validOptions[0]?.trim() || "",
        option2: validOptions[1]?.trim() || "",
        option3: validOptions[2]?.trim() || "",
        count1: 0,
        count2: 0,
        count3: 0,
        isActive: true,
        createdAt: serverTimestamp(),
        createdBy: user.uid,
        createdByEmail: user.email,
      };

      await set(newPollRef, pollData);

      Alert.alert(
        "Success",
        "Poll created successfully!",
        [
          {
            text: "OK",
            onPress: () => navigation.goBack()
          }
        ]
      );

    } catch (error) {
      console.error("Error creating poll:", error);
      setError("Failed to create poll. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [validatePoll, user, title, description, options, navigation]);

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Creating poll...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ================= MAIN RENDER =================
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Poll</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error" size={20} color="#FF5252" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Poll Title */}
        <View style={styles.section}>
          <Text style={styles.label}>Poll Title *</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Enter poll title"
            placeholderTextColor="#999"
            maxLength={200}
            editable={!loading}
          />
          <Text style={styles.helperText}>
            {title.length}/200 characters
          </Text>
        </View>

        {/* Poll Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Enter poll description (optional)"
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
            maxLength={500}
            editable={!loading}
          />
          <Text style={styles.helperText}>
            {description.length}/500 characters
          </Text>
        </View>

        {/* Poll Options */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.label}>Poll Options *</Text>
            {options.length < 10 && (
              <TouchableOpacity onPress={addOption} style={styles.addButton}>
                <MaterialIcons name="add" size={20} color="#007AFF" />
                <Text style={styles.addButtonText}>Add Option</Text>
              </TouchableOpacity>
            )}
          </View>
          
          {options.map((option, index) => (
            <View key={index} style={styles.optionRow}>
              <TextInput
                style={[styles.input, styles.optionInput]}
                value={option}
                onChangeText={(value) => updateOption(index, value)}
                placeholder={`Option ${index + 1}`}
                placeholderTextColor="#999"
                maxLength={100}
                editable={!loading}
              />
              {options.length > 2 && (
                <TouchableOpacity
                  onPress={() => removeOption(index)}
                  style={styles.removeButton}
                  disabled={loading}
                >
                  <MaterialIcons name="remove-circle" size={24} color="#FF5252" />
                </TouchableOpacity>
              )}
            </View>
          ))}
          
          <Text style={styles.helperText}>
            Minimum 2, maximum 10 options. Each option max 100 characters.
          </Text>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={[styles.createButton, loading && styles.disabledButton]}
          onPress={createPoll}
          disabled={loading}
        >
          <Text style={styles.createButtonText}>Create Poll</Text>
        </TouchableOpacity>

        {/* Help Section */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Poll Guidelines</Text>
          <Text style={styles.helpText}>• Title must be 3-200 characters</Text>
          <Text style={styles.helpText}>• Description is optional (max 500 characters)</Text>
          <Text style={styles.helpText}>• Minimum 2 options required</Text>
          <Text style={styles.helpText}>• Maximum 10 options allowed</Text>
          <Text style={styles.helpText}>• Each option max 100 characters</Text>
          <Text style={styles.helpText}>• Duplicate options are not allowed</Text>
        </View>
      </ScrollView>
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
    color: "#666",
    fontSize: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  backButton: {
    padding: 5,
  },
  placeholder: {
    width: 34,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  errorContainer: {
    backgroundColor: "#ffebee",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ffcdd2",
  },
  errorText: {
    color: "#dc3545",
    marginLeft: 8,
    fontSize: 14,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e1e4e8",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  helperText: {
    fontSize: 12,
    color: "#666",
    marginTop: 5,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  optionInput: {
    flex: 1,
    marginRight: 10,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e3f2fd",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addButtonText: {
    color: "#007AFF",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 4,
  },
  removeButton: {
    padding: 4,
  },
  createButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: "#ccc",
    elevation: 0,
    shadowOpacity: 0,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  helpSection: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  helpText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
});
