import { Tabs } from 'expo-router';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Header } from '@/components/header';

const { width } = Dimensions.get('window');

export default function TabLayout() {
  const [activeTab, setActiveTab] = useState('index');

  const handleTabPress = (tabName: string) => {
    setActiveTab(tabName);
  };

  const TabBarIcon = ({
    name,
    color,
    size,
    isFilled,
  }: {
    name: string;
    color: string;
    size: number;
    isFilled?: boolean;
  }) => {
    const iconName = isFilled ? `${name}` : `${name}-outline`;
    return <Ionicons name={iconName as any} size={size} color={color} />;
  };

  return (
    <>
      {/* Header */}
      <Header
        notificationCount={5}
        onNotificationPress={() => console.log('Notification pressed')}
        onProfilePress={() => console.log('Profile pressed')}
      />

      {/* Tabs */}
      <Tabs
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarActiveTintColor: '#1B4332',
          tabBarInactiveTintColor: '#99A1AF',
          tabBarButton: (props) => {
            // Ẩn button cho tab "post" vì sẽ dùng FAB
            if (route.name === 'post') {
              return null;
            }
            return <TouchableOpacity {...props} />;
          },
        })}
      >
        {/* Home Tab */}
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) => (
              <TabBarIcon
                name="home"
                color={activeTab === 'index' ? '#1B4332' : '#6B8E23'}
                size={24}
                isFilled={activeTab === 'index'}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: focused ? '#1B4332' : '#6B8E23',
                    fontWeight: focused ? '700' : '400',
                  },
                ]}
              >
                Home
              </Text>
            ),
          }}
          listeners={{
            tabPress: () => handleTabPress('index'),
          }}
        />

        {/* Search Tab */}
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Search',
            tabBarIcon: ({ color }) => (
              <View style={styles.searchIconContainer}>
                <Ionicons name="search" size={24} color={color} />
                {activeTab === 'explore' && <View style={styles.activeIndicator} />}
              </View>
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: focused ? '#1B4332' : '#6B8E23',
                    fontWeight: focused ? '700' : '400',
                  },
                ]}
              >
                Search
              </Text>
            ),
          }}
          listeners={{
            tabPress: () => handleTabPress('explore'),
          }}
        />

        {/* Post Slot Tab (FAB - Hidden from tab bar) */}
        <Tabs.Screen
          name="post"
          options={{
            title: 'Đăng slot',
            tabBarIcon: ({ color }) => null,
          }}
        />

        {/* Chat Tab */}
        <Tabs.Screen
          name="chat"
          options={{
            title: 'Chat',
            tabBarIcon: ({ color }) => (
              <TabBarIcon
                name="chatbubble"
                color={activeTab === 'chat' ? '#1B4332' : '#6B8E23'}
                size={24}
                isFilled={activeTab === 'chat'}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: focused ? '#1B4332' : '#6B8E23',
                    fontWeight: focused ? '700' : '400',
                  },
                ]}
              >
                Chat
              </Text>
            ),
          }}
          listeners={{
            tabPress: () => handleTabPress('chat'),
          }}
        />

        {/* Profile Tab */}
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => (
              <TabBarIcon
                name="person"
                color={activeTab === 'profile' ? '#1B4332' : '#6B8E23'}
                size={24}
                isFilled={activeTab === 'profile'}
              />
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: focused ? '#1B4332' : '#6B8E23',
                    fontWeight: focused ? '700' : '400',
                  },
                ]}
              >
                Profile
              </Text>
            ),
          }}
          listeners={{
            tabPress: () => handleTabPress('profile'),
          }}
        />
      </Tabs>

      {/* Floating Action Button (FAB) */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => console.log('Post slot pressed')}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#95E061', '#7CB342', '#2D6A4F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.fabGradient}
          >
            <Ionicons name="add" size={32} color="white" />
          </LinearGradient>
          <Text style={styles.fabText}>Đăng slot</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 78,
    paddingTop: 9,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: 'white',
    borderTopWidth: 1.25,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontFamily: 'Arimo',
    marginTop: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: 'Arimo',
    marginTop: 4,
  },
  searchIconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -2,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#1B4332',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 90,
    alignSelf: 'center',
    alignItems: 'center',
    gap: 8,
  },
  fab: {
    alignItems: 'center',
    gap: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0D533D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    fontSize: 11,
    fontFamily: 'Arimo',
    color: '#364153',
    textAlign: 'center',
  },
});
