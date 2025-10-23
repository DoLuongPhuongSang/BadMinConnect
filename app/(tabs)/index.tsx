import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { Typography } from '@/components/ui/Typography';
import { COLORS } from '@/constants/theme';
import LoginScreen from '@/app/login'; 

export default function HomeScreen() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return <LoginScreen />;
  }
};