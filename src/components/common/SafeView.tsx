// 🛡️ Unified Safe View Component - TypeScript + Theme-aware
// Replaces AppSafeView.jsx with better safe area handling

import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  SafeAreaView as RNSafeAreaView,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING } from '@/src/styles';

export interface SafeViewProps {
  children: React.ReactNode;
  style?: ViewStyle;
  backgroundColor?: string;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
  includeHeader?: boolean;
  includeTabBar?: boolean;
}

const SafeViewContent: React.FC<SafeViewProps> = ({
  children,
  style,
  backgroundColor = COLORS.background,
  edges = ['top', 'left', 'right'],
  includeHeader = false,
  includeTabBar = false,
}) => {
  const insets = useSafeAreaInsets();

  // Calculate padding based on edges
  const getPadding = () => {
    const padding: ViewStyle = {};

    if (edges.includes('top')) {
      padding.paddingTop = insets.top;
      // Add extra space if header is included
      if (includeHeader) {
        padding.paddingTop = Math.max(insets.top, SPACING.xl);
      }
    }

    if (edges.includes('bottom')) {
      padding.paddingBottom = insets.bottom;
      // Add extra space if tab bar is included
      if (includeTabBar) {
        padding.paddingBottom = Math.max(insets.bottom, SPACING.xxl);
      }
    }

    if (edges.includes('left')) {
      padding.paddingLeft = insets.left;
    }

    if (edges.includes('right')) {
      padding.paddingRight = insets.right;
    }

    return padding;
  };

  return (
    <RNSafeAreaView
      style={[styles.safeArea, { backgroundColor }]}
      edges={edges}
    >
      <View style={[styles.content, getPadding(), style]}>
        {children}
      </View>
    </RNSafeAreaView>
  );
};

export const SafeView: React.FC<SafeViewProps> = (props) => {
  return (
    <SafeAreaProvider>
      <SafeViewContent {...props} />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

// Legacy export for backward compatibility during migration
export { SafeView as AppSafeView };
export default SafeView;

// Utility hooks for direct safe area access
export const useSafeArea = () => {
  const insets = useSafeAreaInsets();
  return insets;
};

// Preset configurations for common use cases
export const SafeViewPresets = {
  // Full screen with all edges
  full: {
    edges: ['top', 'bottom', 'left', 'right'],
  } as SafeViewProps,

  // Screen with header (no top safe area needed)
  withHeader: {
    edges: ['bottom', 'left', 'right'],
    includeHeader: true,
  } as SafeViewProps,

  // Screen with tab bar (no bottom safe area needed)
  withTabBar: {
    edges: ['top', 'left', 'right'],
    includeTabBar: true,
  } as SafeViewProps,

  // Modal/screen overlay (minimal safe area)
  modal: {
    edges: ['top', 'left', 'right'],
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  } as SafeViewProps,

  // Content only (no safe area)
  content: {
    edges: [],
  } as SafeViewProps,
};
