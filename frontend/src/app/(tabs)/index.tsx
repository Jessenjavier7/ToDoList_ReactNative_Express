import {
  View,
  Text,
  Pressable,
  StyleSheet,
  FlatList,
  Alert,
} from "react-native";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import Todo from "@/types/todo";

import { useFocusEffect } from "expo-router";
import { useCallback } from "react";

import BaseEndpoint from "@/utils/api";

export default function HomeScreen() {
  const [email, setEmail] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  // Get User Information
  useEffect(() => {
    const getToken = async () => {
      const token = await SecureStore.getItemAsync("accessToken");

      if (!token) {
        console.error("TOKEN EXPIRED!");
        router.replace("/login");
        return;
      }

      const payload = token.split(".")[1];

      if (!payload) return;

      const decodedPayload = JSON.parse(
        atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
      );

      console.log(decodedPayload);

      setEmail(decodedPayload.email);
    };

    getToken();
  }, []);

  // Get Todos
  // Get Todos whenever Home Screen is focused
  useFocusEffect(
    useCallback(() => {
      const getTodos = async () => {
        try {
          const token = await SecureStore.getItemAsync("accessToken");

          if (!token) {
            console.error("Failed retrieving Token");
            router.replace("/login");
            return;
          }

          const getTodosResponse = await fetch(`${BaseEndpoint}/api/todos/`, {
            method: "GET",
            headers: {
              Authorization: "Bearer " + token,
            },
          });

          if (!getTodosResponse.ok) {
            throw new Error("Failed fetching todos");
          }

          const data = await getTodosResponse.json();

          setTodos(data.data);
        } catch (error) {
          console.error("Get Todos Error:", error);
        }
      };

      getTodos();
    }, []),
  );

  //Delete Todo

  const handleDelete = async (id: Number) => {
    const token = await SecureStore.getItemAsync("accessToken");

    if (!token) {
      return;
    }

    await fetch(`${BaseEndpoint}/api/todos/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: "Bearer " + token,
      },
    });

    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id != id));

    Alert.alert("Success", "Todo deleted successfully!");
  };

  // Logout
  const handleLogout = async () => {
    try {
      await SecureStore.deleteItemAsync("accessToken");

      console.log("Logout successful!");

      router.replace("/login");
    } catch (error) {
      console.error("Logout Error:", error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Home! {email}</Text>

      {/* Todo List */}
      <Text style={styles.subtitle}>Your Todos</Text>

      <FlatList
        data={todos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.todoItem}>
            <View style={styles.todoContent}>
              <Text style={styles.todoTitle}>{item.title}</Text>

              <Text style={styles.todoStatus}>{item.description}</Text>

              <Text style={styles.todoStatus}>
                {item.is_completed ? "Completed" : "Not Completed"}
              </Text>
            </View>

            <View style={styles.actionButtons}>
              <Pressable
                style={styles.editButton}
                onPress={() =>
                  router.push({
                    pathname: "/todo",
                    params: {
                      id: item.id.toString(),
                      title: item.title,
                      description: item.description,
                      is_completed: item.is_completed.toString(),
                    },
                  })
                }
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No todos available.</Text>
        }
        style={styles.todoList}
      />

      <Pressable style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 30,
    marginBottom: 15,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  editButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },

  editButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "#D4A017",
    padding: 15,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  todoList: {
    width: "100%",
    flexGrow: 0,
  },
  todoItem: {
    backgroundColor: "#F2F2F2",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  todoContent: {
    flex: 1,
  },

  deleteButton: {
    backgroundColor: "#DC2626",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    marginLeft: 10,
  },

  deleteButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  todoTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },
  todoStatus: {
    fontSize: 14,
    color: "#666666",
    marginTop: 5,
  },
  emptyText: {
    textAlign: "center",
    color: "#888888",
  },
});
