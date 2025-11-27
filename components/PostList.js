// PostList.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CommentSection from "./CommentSection";

const { width } = Dimensions.get("window");

const timeAgo = (timestamp) => {
  if (!timestamp) return "";
  const now = Date.now();
  const diff = Math.floor((now - timestamp) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

export default function PostList({ posts }) {
  const [reactions, setReactions] = useState({});

  useEffect(() => {
    setReactions((prev) => {
      const next = { ...prev };
      posts.forEach((p) => {
        if (!next[p.id]) {
          next[p.id] = {
            hearts: false,
            heartsCount: 0,
          };
        }
      });
      return next;
    });
  }, [posts]);

  const toggleHeart = (postId) => {
    setReactions((prev) => {
      const post = prev[postId];
      const newHeart = !post.hearts;
      return {
        ...prev,
        [postId]: {
          ...post,
          hearts: newHeart,
          heartsCount: Math.max(0, post.heartsCount + (newHeart ? 1 : -1)),
        },
      };
    });
  };

  const renderItem = useCallback(
    ({ item }) => {
      const r =
        reactions[item.id] || {
          hearts: false,
          heartsCount: 0,
        };

      return (
        <View style={styles.postWrapper}>
          <View style={styles.postCard}>
            {/* 👤 Header */}
            <View style={styles.header}>
              <Image
                source={typeof item.avatar === "string" ? { uri: item.avatar } : item.avatar}
                style={styles.avatar}
              />
              <View style={styles.userInfo}>
                <Text style={styles.user}>{item.user}</Text>
                <Text style={styles.time}>{timeAgo(item.timestamp)}</Text>
              </View>
              <TouchableOpacity style={styles.moreButton}>
                <Ionicons name="ellipsis-horizontal" size={16} color="#A8A8A8" />
              </TouchableOpacity>
            </View>

            {/* 🧠 Content */}
            {item.content ? (
              <Text style={styles.content}>{item.content}</Text>
            ) : null}

            {/* 🖼️ Image */}
            {item.image && (
              <Image
                source={typeof item.image === "string" ? { uri: item.image } : item.image}
                style={styles.postImage}
              />
            )}

            {/* ❤️ Stats */}
            <View style={styles.statsRow}>
              <View style={styles.reactionStats}>
                {r.heartsCount > 0 && (
                  <Text style={styles.statsText}>{r.heartsCount.toLocaleString()} hearts</Text>
                )}
              </View>
            </View>

            {/* 📱 Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity 
                onPress={() => toggleHeart(item.id)} 
                style={styles.actionButton}
              >
                <Ionicons 
                  name={r.hearts ? "heart" : "heart-outline"} 
                  size={24} 
                  color={r.hearts ? "#FF3040" : "#FFFFFF"} 
                />
                <Text style={[styles.actionText, r.hearts && styles.activeActionText]}>
                  Love
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="chatbubble-outline" size={22} color="#FFFFFF" />
                <Text style={styles.actionText}>Comment</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="paper-plane-outline" size={22} color="#FFFFFF" />
                <Text style={styles.actionText}>Share</Text>
              </TouchableOpacity>
            </View>

            {/* 💬 Comments */}
            <CommentSection />
          </View>
        </View>
      );
    },
    [reactions]
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#000000" 
  },
  listContent: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    paddingBottom: 120,
  },
  postWrapper: { 
    paddingHorizontal: 4 
  },
  postCard: {
    backgroundColor: "#121212",
    marginVertical: 6,
    borderRadius: 12,
    padding: 16,
    alignSelf: "stretch",
    borderWidth: 1,
    borderColor: "#262626",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#363636",
  },
  userInfo: {
    flex: 1,
  },
  user: { 
    fontWeight: "600", 
    fontSize: 14, 
    color: "#FFFFFF",
    marginBottom: 2,
  },
  time: { 
    fontSize: 12, 
    color: "#A8A8A8" 
  },
  moreButton: {
    padding: 4,
  },
  content: { 
    marginBottom: 12, 
    fontSize: 14, 
    color: "#FFFFFF",
    lineHeight: 18,
  },
  postImage: {
    width: "100%",
    height: width * 0.8,
    borderRadius: 8,
    marginBottom: 12,
    resizeMode: "cover",
    backgroundColor: "#262626",
  },
  statsRow: {
    marginBottom: 8,
  },
  reactionStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  statsText: { 
    fontSize: 13, 
    color: "#A8A8A8",
    fontWeight: "500",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 8,
    borderTopWidth: 1,
    borderTopColor: "#262626",
    borderBottomWidth: 1,
    borderBottomColor: "#262626",
    paddingVertical: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actionText: { 
    fontSize: 12, 
    color: "#A8A8A8",
    marginLeft: 6,
    fontWeight: "500",
  },
  activeActionText: {
    color: "#FF3040",
    fontWeight: "600",
  },
});