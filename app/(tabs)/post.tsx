import { SafeView } from '@/src/components';
import { StyleSheet, Text, View } from 'react-native';

export default function PostScreen() {
  return (
    <SafeView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Đăng Slot</Text>
        <Text style={styles.subtitle}>Tạo slot cầu lông mới</Text>
        <Text style={styles.description}>
          Chức năng đang được phát triển...
        </Text>
      </View>
    </SafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A202C',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});
