// NewsFeedScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import PostList from "../components/PostList";

// 🖼️ Local Images
import P1 from "../assets/P1.jpg";
import P2 from "../assets/P2.jpg";
import RaylaPost from "../assets/RaylaPost.jpg";
import P3 from "../assets/P3.jpg";
//import Pic5 from "../assets/Pic5.jpeg";
//import Pic6 from "../assets/Pic6.jpeg";

export default function NewsFeedScreen() {
  const [search, setSearch] = useState("");
  const [postText, setPostText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const [posts, setPosts] = useState([
    {
      id: "1",
      user: "rayla",
      avatar: P1,
      content: " ",
      image: P1,
      timestamp: Date.now() - 1000 * 60 * 60 * 2,
      likes: 243,
      comments: 15,
    },
    {
      id: "2",
      user: "rusel" ,
      avatar: P1,
      content: "... ",
      image:P3 ,
      timestamp: Date.now() - 1000 * 60 * 60 * 5,
      likes: 156,
      comments: 8,
    },
    {
      id: "3",
      user: "Rayla",
      avatar: RaylaPost,
      content: "..",
      image: RaylaPost,
      timestamp: Date.now() - 1000 * 60 * 60 * 24,
      likes: 342,
      comments: 23,
    },
  ]);

  const filteredPosts = posts.filter(
    (p) =>
      p.user.toLowerCase().includes(search.toLowerCase()) ||
      p.content.toLowerCase().includes(search.toLowerCase())
  );

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission required", "Please allow access to gallery.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handlePost = () => {
    if (!postText.trim() && !selectedImage) return;

    const newPost = {
      id: Date.now().toString(),
      user: "rusel",
      avatar: P2,
      content: postText.trim(),
      image: selectedImage ? { uri: selectedImage } : null,
      timestamp: Date.now(),
      likes: 0,
      comments: 0,
    };

    setPosts([newPost, ...posts]);
    setPostText("");
    setSelectedImage(null);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <View style={styles.container}>
        {/* 🔍 Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#A8A8A8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#A8A8A8"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color="#A8A8A8" />
            </TouchableOpacity>
          )}
        </View>

        {/* ✨ Create Post Box */}
        <View style={styles.postBox}>
          <Image source={P2} style={styles.avatar} />
          <TouchableOpacity 
            style={styles.postInputContainer}
            onPress={() => {
              // Focus on text input
            }}
          >
            <Text style={styles.postInputPlaceholder}>What's on your mind?</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
            <Ionicons name="image-outline" size={24} color="#0095F6" />
          </TouchableOpacity>
        </View>

        {selectedImage && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: selectedImage }} style={styles.preview} />
            <View style={styles.previewActions}>
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={() => setSelectedImage(null)}
              >
                <Ionicons name="close-circle" size={24} color="#ff3040" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handlePost}
                style={styles.postButton}
              >
                <Text style={styles.postButtonText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* 📰 Post List */}
        <View style={styles.postListWrapper}>
          <PostList posts={filteredPosts} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#000000",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#262626",
    borderRadius: 10,
    paddingHorizontal: 14,
    margin: 16,
    marginTop: 8, // Reduced top margin since navigation header handles spacing
    height: 40,
    borderWidth: 1,
    borderColor: "#363636",
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 16,
    color: "#FFFFFF",
    paddingVertical: 8,
  },
  postBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 8,
    borderBottomColor: "#121212",
    backgroundColor: "#000000",
  },
  avatar: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#363636",
  },
  postInputContainer: {
    flex: 1,
    backgroundColor: "#262626",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#363636",
  },
  postInputPlaceholder: {
    color: "#A8A8A8",
    fontSize: 16,
  },
  imageButton: {
    padding: 6,
    marginLeft: 12,
  },
  previewContainer: {
    margin: 16,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#262626",
    borderWidth: 1,
    borderColor: "#363636",
  },
  preview: { 
    width: "100%", 
    height: 300, 
  },
  previewActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    backgroundColor: "#000000",
  },
  removeImageButton: {
    padding: 4,
  },
  postButton: {
    backgroundColor: "#0095F6",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  postButtonText: { 
    color: "#FFFFFF", 
    fontWeight: "bold",
    fontSize: 16,
  },
  postListWrapper: { 
    flex: 1,
    backgroundColor: "#000000",
  },
});