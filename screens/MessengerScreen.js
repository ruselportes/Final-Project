// screens/MessengerScreen.js
import React, { useState, useEffect} from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ChatScreen from "../components/ChatScreen";
import { getAllUsers, getConversations } from "../utils/db";

// Local pictures (fallback)
import Pic from "../assets/P2.jpg";

export default function MessengerScreen({ currentUser }) {
  const [selectedChat, setSelectedChat] = useState(null);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const theme = {
    background: "#000000",
    card: "#121212",
    text: "#FFFFFF",
    placeholder: "#A8A8A8",
    accent: "#0095F6",
    border: "#262626",
    secondaryText: "#E5E5E5",
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const dbUsers = await getAllUsers();
      
      // Filter out the current user from the list and ensure name exists
      const otherUsers = dbUsers
        .filter(user => user.id !== currentUser?.id)
        .map(user => ({
          ...user,
          name: user.username || user.email || 'Unknown User',
          status: Math.random() > 0.5 ? "Online" : "Offline",
          lastMessage: "Tap to start conversation",
          lastTime: "",
          unreadCount: 0,
          avatar: user.avatar ? { uri: user.avatar } : Pic
        }));

      // Try to load real conversation data
      try {
        const conversations = await getConversations(currentUser.id);
        conversations.forEach(conv => {
          const userIndex = otherUsers.findIndex(u => u.id === conv.user_id);
          if (userIndex !== -1) {
            otherUsers[userIndex].lastMessage = conv.last_message || "Tap to start conversation";
            otherUsers[userIndex].lastTime = formatTime(conv.timestamp);
          }
        });
      } catch (convError) {
        console.log('Error loading conversations:', convError);
      }

      setUsers(otherUsers);
    } catch (error) {
      console.log('Error loading users:', error);
      setUsers(getDemoUsers());
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 24 * 60 * 60 * 1000) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getDemoUsers = () => [
    {
      id: "1",
      name: "Smith",
      username: "smith",
      avatar: Pic,
      status: "Online",
      lastMessage: "See you later! 👋",
      lastTime: "2:45 PM",
      unreadCount: 2,
    },
    {
      id: "2", 
      name: "Ryan",
      username: "ryan",
      avatar: Pic,
      status: "Offline",
      lastMessage: "Working on a project 💻",
      lastTime: "11:12 AM",
      unreadCount: 0,
    },
  ];

  // FIXED: Add null check for user.name
  const filteredUsers = users.filter((u) =>
    u.name && u.name.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedChat) {
    return (
      <ChatScreen
        user={selectedChat}
        goBack={() => setSelectedChat(null)}
        isDark={true}
        currentUser={currentUser}
      />
    );
  }

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: 'center', marginTop: 20 }}>
          Loading users...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.background}
        translucent={false}
      />

      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.text }]}>Messages</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="videocam-outline" size={24} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="create-outline" size={24} color={theme.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBar,
          { 
            backgroundColor: theme.card, 
            borderColor: theme.border,
          },
        ]}
      >
        <Ionicons
          name="search"
          size={18}
          color={theme.placeholder}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search"
          placeholderTextColor={theme.placeholder}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {/* Chat heads */}
      <View style={[styles.headContainer, { borderBottomColor: theme.border }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.headScrollContent}
        >
          <TouchableOpacity style={styles.headItem}>
            <View style={[styles.yourStoryHead, { borderColor: theme.border }]}>
              <Image source={Pic} style={styles.headAvatar} />
              <View style={styles.addStoryIcon}>
                <Ionicons name="add-circle" size={16} color={theme.accent} />
              </View>
            </View>
            <Text style={[styles.headName, { color: theme.text }]}>
              Your story
            </Text>
          </TouchableOpacity>
          
          {users.map((user) => (
            <TouchableOpacity
              key={user.id}
              style={styles.headItem}
              onPress={() => setSelectedChat(user)}
            >
              <View style={[styles.headWrapper, { borderColor: user.status === "Online" ? theme.accent : theme.border }]}>
                <Image 
                  source={user.avatar} 
                  style={styles.headAvatar} 
                  defaultSource={Pic}
                />
                {user.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{user.unreadCount}</Text>
                  </View>
                )}
                {user.status === "Online" && (
                  <View style={styles.onlineIndicator} />
                )}
              </View>
              <Text
                style={[styles.headName, { color: theme.text }]}
                numberOfLines={1}
              >
                {user.name || 'Unknown'}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Chat List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chatCard,
              { 
                backgroundColor: theme.card, 
                borderBottomColor: theme.border,
              },
            ]}
            onPress={() => setSelectedChat(item)}
          >
            <View style={[styles.avatarWrapper, { borderColor: item.status === "Online" ? theme.accent : theme.border }]}>
              <Image 
                source={item.avatar} 
                style={styles.avatar} 
                defaultSource={Pic}
              />
              {item.status === "Online" && (
                <View style={styles.onlineIndicator} />
              )}
            </View>
            <View style={styles.chatContent}>
              <View style={styles.row}>
                <Text style={[styles.name, { color: theme.text }]}>
                  {item.name || 'Unknown User'}
                </Text>
                <Text style={[styles.time, { color: theme.placeholder }]}>{item.lastTime}</Text>
              </View>
              <View style={styles.messageRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.lastMessage, { color: theme.placeholder }]}
                >
                  {item.lastMessage}
                </Text>
                {item.unreadCount > 0 && (
                  <View style={styles.unreadBadgeSmall}>
                    <Text style={styles.unreadText}>{item.unreadCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="chatbubble-ellipses-outline" size={64} color={theme.placeholder} />
            <Text style={[styles.emptyText, { color: theme.text }]}>
              No messages yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.placeholder }]}>
              Start a conversation with someone
            </Text>
          </View>
        }
      />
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  title: { 
    fontSize: 24, 
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    padding: 6,
    marginLeft: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  searchInput: { 
    flex: 1, 
    fontSize: 16,
    paddingVertical: 2,
  },
  headContainer: {
    borderBottomWidth: 0.5,
    paddingVertical: 12,
  },
  headScrollContent: {
    paddingHorizontal: 12,
    gap: 16,
  },
  headItem: {
    alignItems: "center",
    width: 68,
  },
  yourStoryHead: {
    borderWidth: 1,
    borderRadius: 33,
    padding: 2,
  },
  headWrapper: {
    borderWidth: 2,
    borderRadius: 31,
    padding: 2,
    position: 'relative',
  },
  headAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  addStoryIcon: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#000000",
    borderRadius: 8,
  },
  headName: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
    fontWeight: "400",
  },
  onlineIndicator: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#0095F6",
    borderWidth: 2,
    borderColor: "#000000",
  },
  unreadBadge: {
    position: "absolute",
    right: -2,
    top: -2,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    paddingHorizontal: 5,
    minWidth: 18,
    height: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#000000",
  },
  chatCard: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  avatarWrapper: {
    position: 'relative',
    borderWidth: 2,
    borderRadius: 27,
    padding: 2,
    marginRight: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 25,
  },
  chatContent: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  time: {
    fontSize: 12,
  },
  messageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  lastMessage: {
    fontSize: 14,
    flex: 1,
    marginRight: 8,
  },
  unreadBadgeSmall: {
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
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