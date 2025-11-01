import { Header } from '@/src/components';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Tabs, useRouter } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function TabLayout() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('index');

  const TabBarIcon = ({ name, focused }: { name: string; focused: boolean }) => {
    const iconName = focused ? name : `${name}-outline`;
    const iconColor = focused ? '#1B4332' : '#6B8E23';
    return <Ionicons name={iconName as any} size={24} color={iconColor} />;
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
          tabBarActiveTintColor: '#1B4332',
          tabBarInactiveTintColor: '#6B8E23',
          tabBarButton: (props: any) => {
            return <TouchableOpacity {...(props as any)} />;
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
            title: 'Home',
            tabBarLabelStyle: [
              styles.tabBarLabel,
              activeTab === 'index' && styles.tabBarLabelActive,
            ],
            tabBarIcon: ({ focused }) => <TabBarIcon name="home" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: 'Search',
            tabBarLabelStyle: [
              styles.tabBarLabel,
              activeTab === 'explore' && styles.tabBarLabelActive,
            ],
            tabBarIcon: ({ focused }) => <TabBarIcon name="search" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="post"
          options={{
            title: '', // Empty title to prevent duplication
            tabBarButton: () => null, // Completely hide from tab bar
            tabBarIcon: () => null,
          }}
        />
        <Tabs.Screen
          name="chat"
          options={{
            title: 'Chat',
            tabBarLabelStyle: [
              styles.tabBarLabel,
              activeTab === 'chat' && styles.tabBarLabelActive,
            ],
            tabBarIcon: ({ focused }) => <TabBarIcon name="chatbubble" focused={focused} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarLabelStyle: [
              styles.tabBarLabel,
              activeTab === 'profile' && styles.tabBarLabelActive,
            ],
            tabBarIcon: ({ focused }) => <TabBarIcon name="person" focused={focused} />,
          }}
        />
      </Tabs>

      {/* Floating Action Button - Circular button only */}
      <View style={styles.fabWrapper}>
        <TouchableOpacity
          style={styles.fab}
          onPress={() => {
            router.push('/(tabs)/post');
          }}>
          <LinearGradient
            colors={['#95E061', '#7CB342', '#2D6A4F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.fabGradient}>
            <Ionicons name="add" size={26} color="#FFF" />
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
      borderTopWidth: 1.25,
      borderTopColor: '#E5E7EB',
      height: 77.95,
      paddingTop: 9.24,
      paddingHorizontal: 16,
      paddingBottom: 0,
      boxShadow: '0px -2px 10px rgba(0, 0, 0, 0.08)',
    },
    default: {
      backgroundColor: '#FFF',
      borderTopWidth: 1.25,
      borderTopColor: '#E5E7EB',
      height: 77.95,
      paddingTop: 9.24,
      paddingHorizontal: 16,
      paddingBottom: 0,
      elevation: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
    },
  }) as any,
  tabBarLabel: {
    fontSize: 11.2,
    fontFamily: 'Arimo-Regular',
    fontWeight: '400',
    color: '#6B8E23',
    lineHeight: 16.8,
  },
  tabBarLabelActive: {
    fontFamily: 'Arimo-Bold',
    fontWeight: '700',
    color: '#1B4332',
  },
  fabWrapper: {
    position: 'absolute',
    bottom: 12,
    left: '50%',
    marginLeft: -28, // Center the 56px button
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 6px -4px rgba(13, 84, 43, 0.30)',
      },
      default: {
        elevation: 6,
        shadowColor: '#2D6A4F',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
    }),
  } as any,
});
