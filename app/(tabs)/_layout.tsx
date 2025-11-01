import { Header } from '@/src/components';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function TabLayout() {
  const [activeTab, setActiveTab] = useState('index');

  const TabBarIcon = ({ name, focused }: { name: string; focused: boolean }) => {
    const iconName = focused ? name : `${name}-outline`;
    return <Ionicons name={iconName as any} size={24} color={focused ? '#0066FF' : '#666'} />;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <Header />

      {/* Main Content */}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarActiveTintColor: '#0066FF',
          tabBarInactiveTintColor: '#666',
          tabBarButton: (props) => {
            // Hide the 'post' tab from tab bar - it's only accessible via FAB
            if (props.children?.props?.name === 'post') {
              return null;
            }
            return <TouchableOpacity {...props} />;
          },
        }}
        screenListeners={{
          tabPress: (e) => {
            const tabName = e.target?.split('-')[0] || 'index';
            setActiveTab(tabName);
          },
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Trang chủ',
            tabBarIcon: ({ focused }) => <TabBarIcon name="home" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Tìm kiếm',
            tabBarIcon: ({ focused }) => <TabBarIcon name="search" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="post"
          options={{
            title: 'Đăng slot',
            tabBarIcon: ({ focused }) => <TabBarIcon name="add-circle" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="chat"
          options={{
            title: 'Chat',
            tabBarIcon: ({ focused }) => <TabBarIcon name="chatbubble" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Cá nhân',
            tabBarIcon: ({ focused }) => <TabBarIcon name="person" focused={focused} />,
          }}
        />
      </Tabs>

      {/* Floating Action Button */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            // Navigate to post tab
            // This will be handled by navigation
          }}>
          <LinearGradient
            colors={['#0066FF', '#00D4FF']}
            style={styles.fabGradient}>
            <Ionicons name="add" size={24} color="#FFF" style={styles.fabIcon} />
            <Text style={styles.fabText}>Đăng slot</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  tabBar: Platform.select({
    web: {
      backgroundColor: '#FFF',
      borderTopWidth: 1,
      borderTopColor: '#E5E9F0',
      height: 60,
      paddingBottom: 5,
      paddingTop: 5,
      boxShadow: '0 -2px 4px rgba(0, 0, 0, 0.1)',
    },
    default: {
      backgroundColor: '#FFF',
      borderTopWidth: 1,
      borderTopColor: '#E5E9F0',
      height: 60,
      paddingBottom: 5,
      paddingTop: 5,
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
  }) as any,
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  fabContainer: Platform.select({
    web: {
      position: 'absolute',
      bottom: 15,
      left: '50%',
      transform: [{ translateX: -60 }],
      boxShadow: '0 4px 12px rgba(0, 102, 255, 0.4)',
    },
    default: {
      position: 'absolute',
      bottom: 12,
      left: '50%',
      marginLeft: -60,
      elevation: 12,
      shadowColor: '#0066FF',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
    },
  }) as any,
  fab: {
    width: 120,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fabGradient: {
    width: 120,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 12,
  },
  fabIcon: {
    marginRight: 6,
  },
  fabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFF',
  },
});
