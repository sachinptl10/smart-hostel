import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  RefreshControl,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import {
  fetchNotices,
  createNoticeThunk,
  updateNoticeThunk,
  deleteNoticeThunk,
  markNoticeReadThunk,
  markAllNoticesReadThunk,
} from '../../../store/slices/noticeSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';
import CustomInput from '../../../components/common/CustomInput';
import CustomButton from '../../../components/common/CustomButton';

const CATEGORIES = ['All', 'Urgent', 'Maintenance', 'Mess', 'General', 'Event'];
const CREATE_CATEGORIES = ['General', 'Urgent', 'Maintenance', 'Mess', 'Event'];
const AUDIENCES = ['All', 'Students', 'Maintenance'];

const NoticeBoardScreen = () => {
  const dispatch = useDispatch();
  const { user, role } = useSelector((state) => state.auth);
  const { notices, unreadCount, isLoading, isSubmitting } = useSelector(
    (state) => state.notices
  );

  const isAdmin = role === 'admin';
  const currentUserId = user?.id || user?._id;

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [targetAudience, setTargetAudience] = useState('All');
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    dispatch(fetchNotices());
  }, [dispatch]);

  const filteredNotices = notices.filter((n) => {
    const matchesCat =
      categoryFilter === 'All' ? true : n.category === categoryFilter;
    const matchesSearch = searchQuery.trim()
      ? n.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.trim().toLowerCase())
      : true;
    return matchesCat && matchesSearch;
  });

  const openCreateModal = () => {
    setEditingNotice(null);
    setTitle('');
    setContent('');
    setCategory('General');
    setTargetAudience('All');
    setIsPinned(false);
    setIsModalOpen(true);
  };

  const openEditModal = (notice) => {
    setEditingNotice(notice);
    setTitle(notice.title);
    setContent(notice.content);
    setCategory(notice.category || 'General');
    setTargetAudience(notice.targetAudience || 'All');
    setIsPinned(Boolean(notice.isPinned));
    setIsModalOpen(true);
  };

  const handleSaveNotice = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Validation Error', 'Title and content are required');
      return;
    }

    const payload = {
      title: title.trim(),
      content: content.trim(),
      category,
      targetAudience,
      isPinned,
    };

    try {
      if (editingNotice) {
        await dispatch(
          updateNoticeThunk({ id: editingNotice._id, noticeData: payload })
        ).unwrap();
        Alert.alert('Updated', 'Notice updated successfully.');
      } else {
        await dispatch(createNoticeThunk(payload)).unwrap();
        Alert.alert('Published', 'Notice published and notifications sent.');
      }
      setIsModalOpen(false);
    } catch (err) {
      Alert.alert('Error', err || 'Failed to save notice');
    }
  };

  const handleDeleteNotice = (notice) => {
    Alert.alert(
      'Delete Notice',
      `Are you sure you want to delete "${notice.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteNoticeThunk(notice._id)).unwrap();
            } catch (err) {
              Alert.alert('Error', err || 'Could not delete notice');
            }
          },
        },
      ]
    );
  };

  const isUnread = (notice) => {
    if (!currentUserId || !notice.readBy) return false;
    return !notice.readBy.some((id) => id.toString() === currentUserId.toString());
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchNotices())}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>Notice Board</Text>
            <Text style={styles.screenSub}>
              Announcements & Hostel Notifications
            </Text>
          </View>
          {isAdmin ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={openCreateModal}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>New Notice</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Notifications Banner */}
        {unreadCount > 0 ? (
          <View style={styles.notifBanner}>
            <View style={styles.notifLeft}>
              <Ionicons
                name="notifications"
                size={18}
                color={colors.primaryLight}
              />
              <Text style={styles.notifText}>
                {unreadCount} unread {unreadCount === 1 ? 'notification' : 'notifications'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => dispatch(markAllNoticesReadThunk())}
            >
              <Text style={styles.markAllText}>Mark all read</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notices..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setCategoryFilter(cat)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Notice Cards */}
        {filteredNotices.length > 0 ? (
          filteredNotices.map((notice) => {
            const unread = isUnread(notice);
            return (
              <TouchableOpacity
                key={notice._id}
                activeOpacity={0.9}
                onPress={() => {
                  if (unread) dispatch(markNoticeReadThunk(notice._id));
                }}
              >
                <Card
                  style={[
                    styles.noticeCard,
                    unread && styles.unreadCardBorder,
                  ]}
                >
                  <View style={styles.topRow}>
                    <View style={styles.badgeGroup}>
                      <StatusBadge label={notice.category} />
                      {notice.isPinned ? (
                        <View style={styles.pinPill}>
                          <Ionicons name="pin" size={12} color={colors.danger} />
                          <Text style={styles.pinText}>Pinned</Text>
                        </View>
                      ) : null}
                      {unread ? (
                        <View style={styles.newPill}>
                          <Text style={styles.newPillText}>NEW</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.dateText}>
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </Text>
                  </View>

                  <Text style={styles.noticeTitle}>{notice.title}</Text>
                  <Text style={styles.noticeContent}>{notice.content}</Text>

                  <View style={styles.footerRow}>
                    <Text style={styles.audienceText}>
                      Audience: {notice.targetAudience || 'All'}
                    </Text>
                    {isAdmin ? (
                      <View style={styles.adminActions}>
                        <TouchableOpacity
                          style={styles.iconBtn}
                          onPress={() => openEditModal(notice)}
                        >
                          <Ionicons
                            name="create-outline"
                            size={18}
                            color={colors.primaryLight}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.iconBtn}
                          onPress={() => handleDeleteNotice(notice)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={18}
                            color={colors.danger}
                          />
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </View>
                </Card>
              </TouchableOpacity>
            );
          })
        ) : (
          <Card>
            <Text style={styles.emptyText}>No notices found.</Text>
          </Card>
        )}
      </ScrollView>

      {/* CREATE / EDIT NOTICE MODAL (Admin) */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingNotice ? 'Update Notice' : 'Create New Notice'}
              </Text>
              <TouchableOpacity onPress={() => setIsModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <CustomInput
                label="Notice Title"
                placeholder="e.g. Hostel Gate Timing Update"
                value={title}
                onChangeText={setTitle}
              />

              <CustomInput
                label="Message Content"
                placeholder="Write the full announcement..."
                value={content}
                onChangeText={setContent}
                multiline
              />

              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.chipsWrap}>
                {CREATE_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Target Audience</Text>
              <View style={styles.chipsWrap}>
                {AUDIENCES.map((aud) => {
                  const active = targetAudience === aud;
                  return (
                    <TouchableOpacity
                      key={aud}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setTargetAudience(aud)}
                    >
                      <Text
                        style={[styles.chipText, active && styles.chipTextActive]}
                      >
                        {aud}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Pin to Top</Text>
                <Switch
                  value={isPinned}
                  onValueChange={setIsPinned}
                  trackColor={{ false: '#CBD5E1', true: colors.primaryLight }}
                />
              </View>

              <CustomButton
                title={editingNotice ? 'Save Changes' : 'Publish Notice'}
                onPress={handleSaveNotice}
                loading={isSubmitting}
                style={{ marginTop: 12 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    paddingTop: 48,
    paddingBottom: 30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  screenTitle: {
    fontSize: typography.fontSizes.xxl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  screenSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 4,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
    fontSize: typography.fontSizes.sm,
  },
  notifBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  notifLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notifText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primary,
  },
  markAllText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.bold,
    color: colors.primaryLight,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 10,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSizes.xs,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  noticeCard: {
    marginVertical: 6,
  },
  unreadCardBorder: {
    borderColor: colors.primaryLight,
    borderWidth: 1.5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.dangerLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  pinText: {
    fontSize: 10,
    fontWeight: typography.fontWeights.bold,
    color: colors.danger,
  },
  newPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: typography.fontWeights.bold,
  },
  dateText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  noticeTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  noticeContent: {
    fontSize: typography.fontSizes.xs + 1,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  audienceText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  adminActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    paddingVertical: 16,
    fontSize: typography.fontSizes.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  fieldLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primaryLight,
  },
  chipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 6,
  },
  switchLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
  },
});

export default NoticeBoardScreen;
