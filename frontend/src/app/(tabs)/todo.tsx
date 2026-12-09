import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import BaseEndpoint from "@/utils/api";

export default function TodoScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Get parameters from navigation
  const {
    id,
    title: paramTitle,
    description: paramDescription,
    is_completed,
  } = useLocalSearchParams<{
    id?: string;
    title?: string;
    description?: string;
    is_completed?: string;
  }>();

  // Determine whether this is Add or Edit mode
  const isEditMode = Boolean(id);

  // Populate form when editing
  useEffect(() => {
    if (isEditMode) {
      setTitle(paramTitle ?? "");
      setDescription(paramDescription ?? "");
      setIsCompleted(is_completed === "true");
    }
  }, [id, paramTitle, paramDescription, is_completed]);

  const handleSubmitTodo = async () => {
    // Validate input
    if (!title.trim() || !description.trim()) {
      Alert.alert("Validation Error", "Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      // Get Token
      const token = await SecureStore.getItemAsync("accessToken");

      if (!token) {
        Alert.alert("Error", "Token not found. Please login again.");
        router.replace("/login");
        return;
      }

      // Determine API endpoint and HTTP method
      const url = isEditMode
        ? `${BaseEndpoint}/api/todos/${id}`
        : `${BaseEndpoint}/api/todos`;

      const method = isEditMode ? "PUT" : "POST";

      // Send request
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          is_completed: isCompleted,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `Failed to ${isEditMode ? "update" : "create"} todo`,
        );
      }

      // Show success message
      Alert.alert(
        "Success",
        isEditMode
          ? "Todo updated successfully!"
          : "Todo created successfully!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ],
      );
    } catch (error) {
      console.error("Todo Error:", error);

      Alert.alert(
        "Error",
        isEditMode ? "Failed to update todo." : "Failed to create todo.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>
          {isEditMode ? "Edit Todo" : "Add New Todo"}
        </Text>

        {/* Title */}
        <Text style={styles.label}>Title</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter todo title"
          value={title}
          onChangeText={setTitle}
        />

        {/* Description */}
        <Text style={styles.label}>Description</Text>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter todo description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Completed Status */}
        <View style={styles.switchContainer}>
          <Text style={styles.label}>Completed</Text>

          <Switch value={isCompleted} onValueChange={setIsCompleted} />
        </View>

        {/* Submit Button */}
        <Pressable
          style={[styles.button, loading && styles.disabledButton]}
          onPress={handleSubmitTodo}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Saving..." : isEditMode ? "Update Todo" : "Add Todo"}
          </Text>
        </Pressable>

        {/* Cancel Button */}
        <Pressable style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: "center",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
  },

  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: "#F9FAFB",
  },

  textArea: {
    height: 120,
  },

  switchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
  },

  button: {
    backgroundColor: "#D4A017",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  cancelButton: {
    padding: 15,
    alignItems: "center",
    marginTop: 10,
  },

  cancelButtonText: {
    color: "#666666",
    fontSize: 16,
    fontWeight: "600",
  },
});
