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
import { useTranslation } from 'react-i18next';
import { useSelector } from "react-redux";
import { getTheme } from "../constants/theme";
import { styles as authStyles } from "../styles/authStyles";

export default function GroupListScreen() {
  const darkMode = useSelector((state) => state.ui.darkMode);
  const theme = getTheme(darkMode);
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [groups, setGroups] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(null);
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

  const levels = [
    t("groupList.levels.all"),
    t("groupList.levels.beginner"),
    t("groupList.levels.intermediate"),
    t("groupList.levels.good"),
    t("groupList.levels.excellent"),
    t("groupList.levels.professional")
  ];
  const sortOptions = [
    { value: 'members', label: t("groupList.sort.members") },
    { value: 'newest', label: t("groupList.sort.newest") },
  ];

  // Initialize selectedLevel
  useEffect(() => {
    if (selectedLevel === null && levels.length > 0) {
      setSelectedLevel(levels[0]);
    }
  }, [levels]);

  const myGroups = groups.filter(group => group.status === 'joined');
  const pendingGroups = groups.filter(group => group.status === 'pending');

  const tabFilteredGroups =
    activeTab === 'all' ? groups :
    activeTab === 'my' ? myGroups :
    pendingGroups;

  const levelFilteredGroups = selectedLevel === levels[0]
    ? tabFilteredGroups
    : tabFilteredGroups.filter(group => {
        const groupLevelIndex = levels.indexOf(group.level) || levels.findIndex(l => l.toLowerCase().includes(group.level?.toLowerCase()));
        return selectedLevel && levels.indexOf(selectedLevel) === groupLevelIndex;
      });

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
      setError(err.response?.data?.message || t("groupList.error.load"));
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
      Alert.alert(t("common.error"), err.response?.data?.message || t("groupList.error.cancel"));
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
      Alert.alert(t("common.error"), err.response?.data?.message || t("groupList.error.leave"));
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
          Alert.alert(t("common.success"), t("groupList.alerts.joinSuccess"));
        }
      } catch (err) {
        console.error('Join group error:', err);
        Alert.alert(t("common.error"), err.response?.data?.message || t("groupList.error.join"));
      }
    } else if (currentStatus === 'joined') {
      const group = groups.find(g => g._id === groupId);
      Alert.alert(
        t("groupList.alerts.leaveTitle"),
        t("groupList.alerts.leaveMessage").replace('{groupName}', group?.name),
        [
          {
            text: t("groupList.alerts.cancel"),
            style: 'cancel',
          },
          {
            text: t("groupList.alerts.leaveConfirm"),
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
      t("groupList.alerts.cancelRequestTitle"),
      t("groupList.alerts.cancelRequestMessage").replace('{groupName}', groupName),
      [
        {
          text: t("groupList.alerts.no"),
          style: 'cancel',
        },
        {
          text: t("groupList.alerts.cancelRequestConfirm"),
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
      errors.name = t("createGroup.validation.nameRequired");
    } else if (newGroupName.trim().length < 3) {
      errors.name = t("createGroup.validation.nameMinLength");
    }
    if (!newGroupLocation.trim()) {
      errors.location = t("createGroup.validation.locationRequired");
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
        Alert.alert(t("common.success"), t("groupList.alerts.createSuccess"));
      }
    } catch (err) {
      console.error('Create group error:', err);
      Alert.alert(t("common.error"), err.response?.data?.message || t("groupList.error.create"));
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
        source={theme.backgroundImage1}
        style={authStyles.background}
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
          <Text style={styles.title}>{t("groupList.title")}</Text>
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
            placeholder={t("groupList.search.placeholder")}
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
            <Text style={styles.loadingText}>{t("groupList.loading")}</Text>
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
              <Text style={styles.retryButtonText}>{t("groupList.error.retry")}</Text>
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
                  ? t("groupList.empty.my")
                  : activeTab === 'pending'
                  ? t("groupList.empty.pending")
                  : t("groupList.empty.all")}
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === 'my'
                  ? t("groupList.empty.mySubtext")
                  : activeTab === 'pending'
                  ? t("groupList.empty.pendingSubtext")
                  : t("groupList.empty.allSubtext")}
              </Text>
            </View>
          }
        />
        )}

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('CreateGroupScreen')}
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
            navigation.navigate('ChatDetail', {
              conversationId: selectedGroup.conversationId,
              groupName: selectedGroup.name,
              isGroupChat: true,
              memberCount: selectedGroup.memberCount,
              group: selectedGroup,
            });
          }
        }}
        onViewMembers={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            navigation.navigate('GroupMembersScreen', { group: selectedGroup });
          }
        }}
        onGroupSettings={() => {
          if (selectedGroup) {
            setShowDetailModal(false);
            navigation.navigate('GroupSettingsScreen', { group: selectedGroup });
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