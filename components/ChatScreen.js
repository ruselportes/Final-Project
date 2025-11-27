// components/ChatScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { saveMessage, getMessages } from "../utils/db";

export default function ChatScreen({ user, goBack, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const theme = {
    background: "#000000",
    bubbleMine: "#0095F6",
    bubbleTheirs: "#262626",
    text: "#FFFFFF",
    placeholder: "#A8A8A8",
    border: "#262626",
  };

  // Load messages when component mounts
  useEffect(() => {
    loadMessages();
  }, [user.id]);

  const loadMessages = async () => {
    try {
      const savedMessages = await getMessages(currentUser.id, user.id);
      const formattedMessages = savedMessages.map(msg => ({
        id: msg.id.toString(),
        text: msg.message_text,
        fromMe: msg.sender_id === currentUser.id,
        time: formatTime(msg.timestamp),
        sender: msg.sender_name,
      }));
      setMessages(formattedMessages);
    } catch (error) {
      console.log('Error loading messages:', error);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    try {
      // Save message to database
      await saveMessage(currentUser.id, user.id, input.trim());
      
      // Reload messages to get the latest
      await loadMessages();
      
      // Clear input
      setInput("");
    } catch (error) {
      console.log('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    }
  };

  const renderMessage = ({ item }) => (
    <View
      style={[
        styles.messageRow,
        item.fromMe ? styles.myRow : styles.theirRow,
      ]}
    >
      {!item.fromMe && (
        <Image source={user.avatar} style={styles.avatarSmall} />
      )}
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: item.fromMe
              ? theme.bubbleMine
              : theme.bubbleTheirs,
          },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            { color: item.fromMe ? "#FFFFFF" : theme.text },
          ]}
        >
          {item.text}
        </Text>
        <Text
          style={[
            styles.timeText,
            { color: item.fromMe ? "#B3D9FF" : "#A8A8A8" },
          ]}
        >
          {item.time}
        </Text>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 100}
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Ionicons name="chevron-back" size={28} color={theme.text} />
        </TouchableOpacity>
        
        <View style={styles.headerUser}>
          <Image source={user.avatar} style={styles.headerAvatar} />
          <View style={styles.headerInfo}>
            <Text style={[styles.headerName, { color: theme.text }]}>
              {user.name}
            </Text>
            <Text style={[styles.headerStatus, { 
              color: user.status === "Online" ? "#0095F6" : theme.placeholder 
            }]}>
              {user.status}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="call-outline" size={22} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="videocam-outline" size={22} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubble-ellipses-outline" size={64} color={theme.placeholder} />
            <Text style={[styles.emptyChat, { color: theme.placeholder }]}>
              No messages yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.placeholder }]}>
              Start a conversation with {user.name}
            </Text>
          </View>
        }
        inverted={false}
      />

      {/* Input */}
      <View
        style={[
          styles.inputContainer,
          { 
            backgroundColor: theme.background,
            borderTopColor: theme.border,
          },
        ]}
      >
        <TouchableOpacity style={styles.inputIcon}>
          <Ionicons name="add-circle-outline" size={28} color={theme.placeholder} />
        </TouchableOpacity>
        
        <View style={[styles.inputWrapper, { backgroundColor: theme.bubbleTheirs }]}>
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder="Message..."
            placeholderTextColor={theme.placeholder}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={sendMessage}
            multiline
          />
          <TouchableOpacity style={styles.inputIcon}>
            <Ionicons name="image-outline" size={24} color={theme.placeholder} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.inputIcon}>
            <Ionicons name="heart-outline" size={24} color={theme.placeholder} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          onPress={sendMessage} 
          style={[
            styles.sendButton,
            { backgroundColor: input.trim() ? theme.bubbleMine : theme.bubbleTheirs }
          ]}
        >
          <Ionicons 
            name={input.trim() ? "send" : "mic"} 
            size={20} 
            color={input.trim() ? "#FFFFFF" : theme.placeholder} 
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    borderBottomWidth: 0.5,
  },
  backButton: {
    padding: 4,
  },
  headerUser: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginLeft: 12,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#363636",
  },
  headerInfo: {
    flex: 1,
  },
  headerName: { 
    fontWeight: "600", 
    fontSize: 16,
    marginBottom: 2,
  },
  headerStatus: { 
    fontSize: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  messageRow: { 
    flexDirection: "row",
    alignItems: "flex-end",
    marginVertical: 4,
  },
  myRow: { 
    justifyContent: "flex-end",
  },
  theirRow: { 
    justifyContent: "flex-start",
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    maxWidth: "75%",
    marginHorizontal: 6,
  },
  messageText: { 
    fontSize: 16,
    lineHeight: 20,
  },
  timeText: { 
    fontSize: 11, 
    textAlign: "right", 
    marginTop: 4,
    opacity: 0.7,
  },
  avatarSmall: { 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#363636",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 30 : 12,
    borderTopWidth: 0.5,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 24,
    paddingHorizontal: 12,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: "#363636",
  },
  input: { 
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
    maxHeight: 100,
  },
  inputIcon: {
    padding: 6,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyChat: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
});