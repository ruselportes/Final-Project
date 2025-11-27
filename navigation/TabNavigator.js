// TabNavigator.js
import React, { useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, Platform, Modal, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import MessengerScreen from "../screens/MessengerScreen";
import NewsFeedScreen from "../screens/NewsFeedScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

// Student Information Modal Component
function StudentInfoModal({ visible, onClose }) {
  const studentInfo = {
    fullName: "Rayla G. Lanaza", // REPLACE WITH YOUR ACTUAL NAME
    submittedTo: "Jay Ian Camelotes",
    bio: "Im Rayla , BSIT-3 Block 4", // REPLACE WITH YOUR ACTUAL BIO
    address: "Poblacion Dagohoy Bohol"// REPLACE OR REMOVE THIS LINE
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.modalTitle}>Student Information</Text>
            
            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Author/Submitted by:</Text>
              <Text style={styles.infoText}>{studentInfo.fullName}</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Submitted To:</Text>
              <Text style={styles.infoText}>{studentInfo.submittedTo}</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.infoLabel}>Bio:</Text>
              <Text style={styles.infoText}>{studentInfo.bio}</Text>
            </View>

            {studentInfo.address && (
              <View style={styles.infoSection}>
                <Text style={styles.infoLabel}>Address:</Text>
                <Text style={styles.infoText}>{studentInfo.address}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// Custom Top Navigation Component
function TopNavigation({ activeTab, onTabChange, onInfoPress }) {
  return (
    <View style={styles.topNav}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      {/* Left side - empty for balance */}
      <View style={styles.sideSection} />
      
      {/* Center - Navigation Tabs */}
      <View style={styles.tabContainer}>
        {["NewsFeed", "Messenger", "Profile"].map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => onTabChange(tab)}
          >
            <Ionicons 
              name={
                tab === "NewsFeed" ? (activeTab === tab ? "home" : "home-outline") :
                tab === "Messenger" ? (activeTab === tab ? "paper-plane" : "paper-plane-outline") :
                (activeTab === tab ? "person" : "person-outline")
              } 
              size={26} 
              color={activeTab === tab ? "#FFFFFF" : "#A8A8A8"} 
            />
            {activeTab === tab && <View style={styles.activeIndicator} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Right side - Info Button */}
      <View style={styles.sideSection}>
        <TouchableOpacity 
          style={styles.infoButton}
          onPress={onInfoPress}
        >
          <Ionicons name="information-circle-outline" size={26} color="#A8A8A8" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TabNavigator({ currentUser, setIsLoggedIn }) {
  const [activeTab, setActiveTab] = useState("NewsFeed");
  const [infoModalVisible, setInfoModalVisible] = useState(false);

  const renderScreen = () => {
    switch (activeTab) {
      case "NewsFeed":
        return <NewsFeedScreen currentUser={currentUser} />;
      case "Messenger":
        return <MessengerScreen currentUser={currentUser} />;
      case "Profile":
        return <ProfileScreen currentUser={currentUser} setIsLoggedIn={setIsLoggedIn} />;
      default:
        return <NewsFeedScreen currentUser={currentUser} />;
    }
  };

  return (
    <View style={styles.container}>
      <TopNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        onInfoPress={() => setInfoModalVisible(true)} 
      />
      <View style={styles.content}>
        {renderScreen()}
      </View>
      
      <StudentInfoModal 
        visible={infoModalVisible}
        onClose={() => setInfoModalVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  topNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#000000",
    paddingHorizontal: 0,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    borderBottomWidth: 0.5,
    borderBottomColor: "#262626",
  },
  sideSection: {
    width: 60, // Balanced width for both sides
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    flex: 1,
    maxWidth: 300, // Limit maximum width for better centering
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 8,
    position: "relative",
    minWidth: 60,
  },
  activeTab: {
    // Additional active state styling if needed
  },
  activeIndicator: {
    position: "absolute",
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
  },
  infoButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#1C1C1C",
    borderRadius: 16,
    padding: 25,
    width: "90%",
    maxHeight: "80%",
    borderWidth: 1,
    borderColor: "#262626",
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 25,
  },
  infoSection: {
    backgroundColor: "#000000",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#262626",
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: "#FFFFFF",
    lineHeight: 20,
  },
  closeButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  closeButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});