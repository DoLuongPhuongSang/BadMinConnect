import React, { useState, useEffect } from "react";
import { ImageBackground, StyleSheet, View } from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import ChatList from "../components/ChatList";
import ChatDetail from "../components/ChatDetail";
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";

const ChatScreen = () => {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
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
    if (chat.type === "group" && chat.groupData) {
      // Navigate to ChatDetail for group chats
      navigation.navigate("ChatDetail", {
        conversationId: chat.id,
        groupName: chat.groupData.name || chat.name,
        isGroupChat: true,
        memberCount: chat.groupData.memberCount,
        group: chat.groupData,
      });
    } else {
      setSelectedChat(chat);
    }
  };

  return (
    <ImageBackground
      source={theme.backgroundImage}
      style={styles.background}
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
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});
