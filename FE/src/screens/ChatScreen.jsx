import React, { useState, useEffect } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import ChatList from "../components/ChatList";
import ChatDetail from "../components/ChatDetail";

const ChatScreen = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const route = useRoute();
  const navigation = useNavigation();

  useEffect(() => {
    if (route.params?.selectedChat) {
      setSelectedChat(route.params.selectedChat);
      navigation.setParams({ selectedChat: undefined });
    }
  }, [route.params?.selectedChat]);

  const handleSelectChat = (chat) => {
    // If it's a group, navigate to GroupChatScreen
    if (chat.type === "group" && chat.groupData) {
      navigation.navigate("GroupChatScreen", { group: chat.groupData });
    } else {
      // Otherwise, show ChatDetail for 1:1 conversations
      setSelectedChat(chat);
    }
  };

  return (
    <ImageBackground
      source={require("../images/background.png")}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={styles.container}>
        {selectedChat ? (
          <ChatDetail
            chatId={selectedChat.id}
            name={selectedChat.name}
            isOnline={selectedChat.isOnline || false}
            onBack={() => setSelectedChat(null)}
          />
        ) : (
          <ChatList onSelectChat={handleSelectChat} />
        )}
      </View>
    </ImageBackground>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
});
