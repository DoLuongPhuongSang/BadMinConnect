import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  TextInput,
  ScrollView,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AppColors, AppSizes, AppFonts } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  GroupCard,
  GroupTabs,
  CreateGroupModal,
  GroupDetailModal,
} from '../components/groups';
import groupService from '../services/groupService';

export default function GroupListScreen() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [groups, setGroups] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState('Tất cả');
  const [sortBy, setSortBy] = useState('members');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupLocation, setNewGroupLocation] = useState('');
  const [newGroupLevel, setNewGroupLevel] = useState('Mới bắt đầu');
  const [formErrors, setFormErrors] = useState({});

  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);

  const levels = ['Tất cả', 'Mới bắt đầu', 'Trung bình', 'Khá', 'Giỏi', 'Chuyên nghiệp'];
  const sortOptions = [
    { value: 'members', label: 'Nhiều thành viên nhất' },
    { value: 'newest', label: 'Mới nhất' },
  ];

  const myGroups = groups.filter(group => group.status === 'joined');
  const pendingGroups = groups.filter(group => group.status === 'pending');

  const tabFilteredGroups =
    activeTab === 'all' ? groups :
    activeTab === 'my' ? myGroups :
    pendingGroups;

  const levelFilteredGroups = selectedLevel === 'Tất cả'
    ? tabFilteredGroups
    : tabFilteredGroups.filter(group => group.level === selectedLevel);

  const searchFilteredGroups = levelFilteredGroups.filter((group) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      group.name.toLowerCase().includes(query) ||
      group.location.toLowerCase().includes(query)
    );
  });

  const currentGroups = [...searchFilteredGroups].sort((a, b) => {
    if (sortBy === 'members') {
      return (b.memberCount || 0) - (a.memberCount || 0);
    } else if (sortBy === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    return 0;
  });

  const fetchGroups = async () => {
    try {
      setError(null);
      const response = await groupService.getAllGroups({
        search: searchQuery,
        level: selectedLevel,
        sortBy,
      });

      if (response.success) {
        setGroups(response.data || []);
      }
    } catch (err) {
      console.error('Fetch groups error:', err);
      setError(err.response?.data?.message || 'Không thể tải danh sách nhóm');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchGroups();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGroups();
    setRefreshing(false);
  };

  const handleCancelRequest = async (groupId) => {
    try {
      const response = await groupService.cancelRequest(groupId);
      if (response.success) {
        setGroups(prevGroups =>
          prevGroups.map(group =>
            group._id === groupId ? { ...group, status: 'none' } : group
          )
        );
      }
    } catch (err) {
      console.error('Cancel request error:', err);
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể hủy yêu cầu');
    }
  };

  const handleLeaveGroup = async (groupId) => {
    try {
      const response = await groupService.leaveGroup(groupId);
      if (response.success) {
        setGroups(prevGroups =>
          prevGroups.map(group =>
            group._id === groupId ? { ...group, status: 'none', memberCount: (group.memberCount || 1) - 1 } : group
          )
        );
      }
    } catch (err) {
      console.error('Leave group error:', err);
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể rời nhóm');
    }
  };

  const toggleJoinGroup = async (groupId, currentStatus) => {
    if (currentStatus === 'none') {
      try {
        const response = await groupService.joinGroup(groupId);
        if (response.success) {
          setGroups(prevGroups =>
            prevGroups.map(group =>
              group._id === groupId ? { ...group, status: 'joined', memberCount: (group.memberCount || 0) + 1 } : group
            )
          );
          Alert.alert('Thành công', 'Bạn đã tham gia nhóm!');
        }
      } catch (err) {
        console.error('Join group error:', err);
        Alert.alert('Lỗi', err.response?.data?.message || 'Không thể tham gia nhóm');
      }
    } else if (currentStatus === 'joined') {
      const group = groups.find(g => g._id === groupId);
      Alert.alert(
        'Rời khỏi nhóm',
        `Bạn có chắc chắn muốn rời khỏi nhóm "${group?.name}"?`,
        [
          {
            text: 'Hủy',
            style: 'cancel',
          },
          {
            text: 'Rời nhóm',
            style: 'destructive',
            onPress: () => handleLeaveGroup(groupId),
          },
        ],
        { cancelable: true }
      );
    }
  };

  const handleDeleteRequest = (groupId, groupName) => {
    Alert.alert(
      'Hủy yêu cầu tham gia',
      `Bạn có chắc chắn muốn hủy yêu cầu tham gia nhóm "${groupName}"?`,
      [
        {
          text: 'Không',
          style: 'cancel',
        },
        {
          text: 'Hủy yêu cầu',
          style: 'destructive',
          onPress: () => handleCancelRequest(groupId),
        },
      ],
      { cancelable: true }
    );
  };

  const openGroup = (group) => {
    setSelectedGroup(group);
    setShowDetailModal(true);
  };

  const validateForm = () => {
    const errors = {};
    if (!newGroupName.trim()) {
      errors.name = 'Vui lòng nhập tên nhóm';
    } else if (newGroupName.trim().length < 3) {
      errors.name = 'Tên nhóm phải có ít nhất 3 ký tự';
    }
    if (!newGroupLocation.trim()) {
      errors.location = 'Vui lòng nhập địa điểm';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitGroup = async () => {
    if (!validateForm()) return;

    try {
      const groupData = {
        name: newGroupName.trim(),
        location: newGroupLocation.trim(),
        level: newGroupLevel,
        description: 'Nhóm mới được tạo, chờ cập nhật mô tả.',
      };

      const response = await groupService.createGroup(groupData);

      if (response.success) {
        setGroups([response.data, ...groups]);
        setNewGroupName('');
        setNewGroupLocation('');
        setNewGroupLevel('Mới bắt đầu');
        setFormErrors({});
        setShowCreateModal(false);
        Alert.alert('Thành công', 'Tạo nhóm mới thành công!');
      }
    } catch (err) {
      console.error('Create group error:', err);
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể tạo nhóm');
    }
  };

  const handleCloseCreateModal = () => {
    setNewGroupName('');
    setNewGroupLocation('');
    setNewGroupLevel('Mới bắt đầu');
    setFormErrors({});
    setShowCreateModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require('../images/background1.png')}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        <LinearGradient
          colors={["#C9FF94", "#7CB342", "#2D6A4F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={AppColors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>Nhóm cầu lông</Text>
          <View style={styles.backButton} />
        </LinearGradient>

        <GroupTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          myGroupsCount={myGroups.length}
          pendingGroupsCount={pendingGroups.length}
        />

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={AppColors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm nhóm hoặc địa điểm..."
            placeholderTextColor={AppColors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color={AppColors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filterAndSortContainer}>
          <View style={styles.filterContainer}>
            <Ionicons name="filter" size={16} color={AppColors.textSecondary} style={styles.filterIcon} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScrollView}>
              {levels.map((level) => (
                <TouchableOpacity
                  key={level}
                  style={[styles.filterChip, selectedLevel === level && styles.filterChipActive]}
                  onPress={() => setSelectedLevel(level)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.filterChipText, selectedLevel === level && styles.filterChipTextActive]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setShowSortMenu(!showSortMenu)}
            activeOpacity={0.7}
          >
            <Ionicons name="swap-vertical" size={18} color={AppColors.secondary} />
          </TouchableOpacity>
        </View>

        {showSortMenu && (
          <View style={styles.sortMenu}>
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={styles.sortMenuItem}
                onPress={() => {
                  setSortBy(option.value);
                  setShowSortMenu(false);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.sortMenuText, sortBy === option.value && styles.sortMenuTextActive]}>
                  {option.label}
                </Text>
                {sortBy === option.value && (
                  <Ionicons name="checkmark" size={18} color={AppColors.secondary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={AppColors.secondary} />
            <Text style={styles.loadingText}>Đang tải danh sách nhóm...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={64} color={AppColors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                setLoading(true);
                fetchGroups();
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="reload" size={20} color={AppColors.white} />
              <Text style={styles.retryButtonText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
          data={currentGroups}
          keyExtractor={(g) => g._id}
          contentContainerStyle={currentGroups.length === 0 ? styles.listEmpty : styles.list}
          renderItem={({ item }) => (
            <GroupCard
              item={item}
              onPress={openGroup}
              onToggleJoin={toggleJoinGroup}
              showDeleteIcon={activeTab === 'pending'}
              onDelete={handleDeleteRequest}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: AppSizes.md }} />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[AppColors.secondary]}
              tintColor={AppColors.secondary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color={AppColors.gray400} />
              <Text style={styles.emptyText}>
                {activeTab === 'my'
                  ? 'Bạn chưa tham gia nhóm nào'
                  : activeTab === 'pending'
                  ? 'Không có yêu cầu nào đang chờ duyệt'
                  : 'Chưa có nhóm nào'}
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === 'my'
                  ? 'Khám phá các nhóm ở tab "Tất cả"'
                  : activeTab === 'pending'
                  ? 'Gửi yêu cầu tham gia nhóm để hiển thị ở đây'
                  : 'Hãy tạo nhóm mới để bắt đầu'}
              </Text>
            </View>
          }
        />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowCreateModal(true)}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[AppColors.secondaryLight, AppColors.secondary]}
            style={styles.fabGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="add" size={28} color={AppColors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </ImageBackground>

      <CreateGroupModal
        visible={showCreateModal}
        onClose={handleCloseCreateModal}
        onSubmit={handleSubmitGroup}
        groupName={newGroupName}
        setGroupName={setNewGroupName}
        groupLocation={newGroupLocation}
        setGroupLocation={setNewGroupLocation}
        groupLevel={newGroupLevel}
        setGroupLevel={setNewGroupLevel}
        formErrors={formErrors}
        setFormErrors={setFormErrors}
      />

      <GroupDetailModal
        visible={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedGroup(null);
        }}
        group={selectedGroup}
        onJoinRequest={() => {
          if (selectedGroup) {
            toggleJoinGroup(selectedGroup._id, selectedGroup.status);
            setShowDetailModal(false);
          }
        }}
        onCancelRequest={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            handleCancelRequest(selectedGroup._id);
          }
        }}
        onChatGroup={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            navigation.navigate('GroupChatScreen', { group: selectedGroup });
          }
        }}
        onViewMembers={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            navigation.navigate('PlayerListScreen', { group: selectedGroup });
          }
        }}
        onLeaveGroup={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            setTimeout(() => {
              toggleJoinGroup(selectedGroup._id, selectedGroup.status);
            }, 300);
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backgroundImage: {
    flex: 1,
  },
  header: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    shadowColor: '#0D532B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  list: {
    padding: AppSizes.lg,
    paddingBottom: AppSizes.xxl * 3,
  },
  listEmpty: {
    flex: 1,
    paddingBottom: AppSizes.xxl * 3,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    paddingHorizontal: AppSizes.md,
    paddingVertical: AppSizes.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: AppSizes.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: AppSizes.xs,
  },
  filterAndSortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: AppSizes.lg,
    marginBottom: AppSizes.md,
    justifyContent: 'space-between',
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  filterIcon: {
    marginRight: AppSizes.sm,
  },
  filterScrollView: {
    flexGrow: 0,
  },
  filterChip: {
    paddingVertical: AppSizes.xs,
    paddingHorizontal: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    marginRight: AppSizes.sm,
    borderWidth: 1,
    borderColor: AppColors.gray300,
  },
  filterChipActive: {
    backgroundColor: AppColors.secondary,
    borderColor: AppColors.secondary,
  },
  filterChipText: {
    fontSize: AppFonts.sm,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textSecondary,
  },
  filterChipTextActive: {
    color: AppColors.white,
  },
  sortButton: {
    width: 40,
    height: 40,
    borderRadius: AppSizes.radiusMd,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: AppColors.secondary,
    marginLeft: AppSizes.sm,
  },
  sortMenu: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    marginHorizontal: AppSizes.lg,
    marginBottom: AppSizes.md,
    borderRadius: AppSizes.radiusMd,
    paddingVertical: AppSizes.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: AppColors.gray200,
  },
  sortMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.md,
  },
  sortMenuText: {
    fontSize: AppFonts.md,
    color: AppColors.textPrimary,
    fontWeight: AppFonts.medium,
  },
  sortMenuTextActive: {
    color: AppColors.secondary,
    fontWeight: AppFonts.semiBold,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  emptyText: {
    fontSize: AppFonts.lg,
    fontWeight: AppFonts.semiBold,
    color: AppColors.textPrimary,
    marginTop: AppSizes.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: AppFonts.sm,
    color: AppColors.textSecondary,
    marginTop: AppSizes.sm,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: AppSizes.xxl,
    right: AppSizes.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    shadowColor: AppColors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: AppSizes.md,
    fontSize: AppFonts.md,
    color: AppColors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: AppSizes.xl,
  },
  errorText: {
    fontSize: AppFonts.md,
    color: AppColors.error,
    marginTop: AppSizes.md,
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.secondary,
    paddingVertical: AppSizes.sm,
    paddingHorizontal: AppSizes.lg,
    borderRadius: AppSizes.radiusMd,
    marginTop: AppSizes.lg,
    gap: AppSizes.xs,
  },
  retryButtonText: {
    color: AppColors.white,
    fontSize: AppFonts.md,
    fontWeight: AppFonts.semiBold,
    marginLeft: AppSizes.xs,
  },
});
