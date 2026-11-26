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
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../../../theme/colors';
import {
  fetchAssets,
  createAssetThunk,
  addRepairRecordThunk,
  registerReplacementThunk,
  seedAssetsThunk,
} from '../../../store/slices/assetSlice';
import Card from '../../../components/common/Card';
import StatusBadge from '../../../components/common/StatusBadge';
import CustomInput from '../../../components/common/CustomInput';
import CustomButton from '../../../components/common/CustomButton';

const CATEGORIES = ['All', 'Fan', 'Light', 'Table', 'Chair', 'Bed', 'Mattress', 'AC'];
const CREATE_CATEGORIES = ['Fan', 'Light', 'Table', 'Chair', 'Bed', 'Mattress', 'AC'];

const CATEGORY_ICONS = {
  Fan: 'aperture-outline',
  Light: 'bulb-outline',
  Table: 'desktop-outline',
  Chair: 'easel-outline',
  Bed: 'bed-outline',
  Mattress: 'layers-outline',
  AC: 'snow-outline',
  Other: 'cube-outline',
};

const AssetManagementScreen = () => {
  const dispatch = useDispatch();
  const { user, role } = useSelector((state) => state.auth);
  const { assets, summary, isLoading, isSubmitting } = useSelector(
    (state) => state.assets
  );

  const isAdmin = role === 'admin';
  const isMaintenance = role === 'maintenance';
  const isStudent = role === 'student';

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected asset for Detail Modal
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Add Asset Modal (Admin only)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [assetId, setAssetId] = useState('');
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Fan');
  const [roomNumber, setRoomNumber] = useState('');
  const [warranty, setWarranty] = useState('2 Years Standard Warranty');
  const [condition, setCondition] = useState('New');

  // Register Replacement Modal (Admin only)
  const [replaceTarget, setReplaceTarget] = useState(null);
  const [newAssetId, setNewAssetId] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newWarranty, setNewWarranty] = useState('2 Years Replacement Warranty');
  const [replacementReason, setReplacementReason] = useState('');
  const [replacementCost, setReplacementCost] = useState('');
  const [staffResponsible, setStaffResponsible] = useState('');

  // Log Repair Modal (Admin / Maintenance)
  const [repairTarget, setRepairTarget] = useState(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [repairCost, setRepairCost] = useState('');
  const [repairedBy, setRepairedBy] = useState(user?.name || '');
  const [repairRemarks, setRepairRemarks] = useState('');

  useEffect(() => {
    dispatch(fetchAssets());
  }, [dispatch]);

  const filteredAssets = assets.filter((item) => {
    const matchesCat =
      categoryFilter === 'All' ? true : item.category === categoryFilter;
    const matchesSearch = searchQuery.trim()
      ? item.assetId.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        item.itemName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        item.roomNumber.toLowerCase().includes(searchQuery.trim().toLowerCase())
      : true;
    return matchesCat && matchesSearch;
  });

  const handleCreateAsset = async () => {
    if (!assetId.trim() || !itemName.trim() || !roomNumber.trim()) {
      Alert.alert(
        'Validation Error',
        'Asset ID, Item Name, and Room Number are required'
      );
      return;
    }
    try {
      await dispatch(
        createAssetThunk({
          assetId: assetId.trim(),
          itemName: itemName.trim(),
          category,
          roomNumber: roomNumber.trim(),
          warranty: warranty.trim(),
          condition,
          workingStatus: condition === 'Damaged' ? 'Not Working' : 'Working',
        })
      ).unwrap();
      setIsAddModalOpen(false);
      setAssetId('');
      setItemName('');
      setRoomNumber('');
      Alert.alert('Success', 'Asset added to room inventory');
    } catch (err) {
      Alert.alert('Error', err || 'Failed to add asset');
    }
  };

  const openReplacementModal = (asset) => {
    setSelectedAsset(null);
    setReplaceTarget(asset);
    setNewAssetId(`${asset.assetId}-R1`);
    setNewItemName(asset.itemName);
    setReplacementReason('');
    setReplacementCost('');
    setStaffResponsible('');
  };

  const handleRegisterReplacement = async () => {
    if (
      !newAssetId.trim() ||
      !newItemName.trim() ||
      !replacementReason.trim() ||
      !staffResponsible.trim()
    ) {
      Alert.alert(
        'Validation Error',
        'New Asset ID, New Item Name, Reason, and Staff Responsible are required'
      );
      return;
    }
    try {
      await dispatch(
        registerReplacementThunk({
          id: replaceTarget._id,
          replacementData: {
            newAssetId: newAssetId.trim(),
            newItemName: newItemName.trim(),
            newWarranty: newWarranty.trim(),
            replacementReason: replacementReason.trim(),
            replacementCost: Number(replacementCost) || 0,
            staffResponsible: staffResponsible.trim(),
          },
        })
      ).unwrap();
      setReplaceTarget(null);
      Alert.alert(
        'Replacement Registered',
        'Old asset retired and new working asset installed.'
      );
    } catch (err) {
      Alert.alert('Error', err || 'Could not register replacement');
    }
  };

  const openRepairModal = (asset) => {
    setSelectedAsset(null);
    setRepairTarget(asset);
    setIssueDescription('');
    setRepairCost('');
    setRepairRemarks('');
  };

  const handleLogRepair = async () => {
    if (!issueDescription.trim() || !repairedBy.trim()) {
      Alert.alert(
        'Validation Error',
        'Issue description and technician name are required'
      );
      return;
    }
    try {
      await dispatch(
        addRepairRecordThunk({
          id: repairTarget._id,
          repairData: {
            issueDescription: issueDescription.trim(),
            repairCost: Number(repairCost) || 0,
            repairedBy: repairedBy.trim(),
            remarks: repairRemarks.trim(),
            newCondition: 'Good',
            newWorkingStatus: 'Working',
          },
        })
      ).unwrap();
      setRepairTarget(null);
      Alert.alert('Success', 'Repair record logged and asset marked Working.');
    } catch (err) {
      Alert.alert('Error', err || 'Failed to log repair');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchAssets())}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>
              {isStudent ? 'Room Assets' : 'Asset Management'}
            </Text>
            <Text style={styles.screenSub}>
              {isStudent
                ? `Read-only inventory for Room ${user?.roomNumber || 'N/A'}`
                : 'Inventory, Warranty, Repairs & Replacements'}
            </Text>
          </View>
          {isAdmin ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => setIsAddModalOpen(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Asset</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* KPI Summary */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiBox}>
            <Text style={styles.kpiVal}>{summary.totalAssets}</Text>
            <Text style={styles.kpiLab}>Total</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.success }]}>
              {summary.workingAssets}
            </Text>
            <Text style={styles.kpiLab}>Working</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.danger }]}>
              {summary.damagedAssets}
            </Text>
            <Text style={styles.kpiLab}>Damaged</Text>
          </View>
          <View style={styles.kpiBox}>
            <Text style={[styles.kpiVal, { color: colors.roleAdmin }]}>
              {summary.replacedAssets}
            </Text>
            <Text style={styles.kpiLab}>Replaced</Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search Asset ID, item name, or room..."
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

        {/* Admin Demo Seeder if empty */}
        {assets.length === 0 && !isLoading ? (
          <Card style={styles.seedCard}>
            <Text style={styles.seedTitle}>No Assets Recorded Yet</Text>
            <Text style={styles.seedSub}>
              {isAdmin
                ? 'Tap below to seed sample room inventory (Fans, Lights, Tables, Chairs, Beds, Mattresses, AC) including a damaged fan ready for replacement.'
                : 'No assets have been assigned to your room inventory yet.'}
            </Text>
            {isAdmin ? (
              <CustomButton
                title="Load Sample Room Assets"
                iconName="cloud-download-outline"
                onPress={() => dispatch(seedAssetsThunk())}
                loading={isLoading}
              />
            ) : null}
          </Card>
        ) : null}

        {/* Asset Cards */}
        {filteredAssets.map((item) => {
          const isRetired =
            item.condition === 'Replaced' || item.workingStatus === 'Retired';
          const isDamaged =
            item.condition === 'Damaged' || item.workingStatus === 'Not Working';

          return (
            <TouchableOpacity
              key={item._id}
              activeOpacity={0.85}
              onPress={() => setSelectedAsset(item)}
            >
              <Card
                style={[
                  styles.assetCard,
                  isDamaged && styles.damagedCardBorder,
                  isRetired && styles.retiredCard,
                ]}
              >
                <View style={styles.assetTopRow}>
                  <View style={styles.assetLeft}>
                    <View
                      style={[
                        styles.catIconBox,
                        {
                          backgroundColor: isDamaged
                            ? colors.dangerLight
                            : colors.accentLight,
                        },
                      ]}
                    >
                      <Ionicons
                        name={CATEGORY_ICONS[item.category] || 'cube-outline'}
                        size={22}
                        color={isDamaged ? colors.danger : colors.primaryLight}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.assetName}>{item.itemName}</Text>
                      <Text style={styles.assetId}>
                        {item.assetId} • Room {item.roomNumber}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.badgesRow}>
                  <StatusBadge label={item.condition} />
                  <StatusBadge label={item.workingStatus} />
                  {item.repairHistory?.length > 0 ? (
                    <Text style={styles.historyCount}>
                      🔧 {item.repairHistory.length} Repair(s)
                    </Text>
                  ) : null}
                  {item.replacementHistory?.length > 0 ? (
                    <Text style={styles.historyCount}>
                      🔄 Replaced
                    </Text>
                  ) : null}
                </View>

                {/* Admin quick action for Damaged / Active items */}
                {isAdmin && !isRetired ? (
                  <View style={styles.adminActionRow}>
                    <TouchableOpacity
                      style={styles.smallActionBtn}
                      onPress={() => openRepairModal(item)}
                    >
                      <Ionicons
                        name="build-outline"
                        size={14}
                        color={colors.primaryLight}
                      />
                      <Text style={styles.smallActionText}>Log Repair</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.smallActionBtn,
                        isDamaged && styles.replaceHighlightBtn,
                      ]}
                      onPress={() => openReplacementModal(item)}
                    >
                      <Ionicons
                        name="swap-horizontal-outline"
                        size={14}
                        color={isDamaged ? '#FFFFFF' : colors.roleAdmin}
                      />
                      <Text
                        style={[
                          styles.smallActionText,
                          {
                            color: isDamaged ? '#FFFFFF' : colors.roleAdmin,
                          },
                        ]}
                      >
                        Register Replacement
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </Card>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ASSET DETAIL MODAL (Read-only for Students, full audit trail) */}
      <Modal
        visible={!!selectedAsset}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedAsset(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{selectedAsset?.itemName}</Text>
                <Text style={styles.modalSub}>
                  {selectedAsset?.assetId} • Room {selectedAsset?.roomNumber}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedAsset(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Category</Text>
                <Text style={styles.detailVal}>{selectedAsset?.category}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Condition</Text>
                <StatusBadge label={selectedAsset?.condition || 'Good'} />
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Working Status</Text>
                <StatusBadge label={selectedAsset?.workingStatus || 'Working'} />
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Purchase Date</Text>
                <Text style={styles.detailVal}>
                  {selectedAsset?.purchaseDate
                    ? new Date(selectedAsset.purchaseDate).toLocaleDateString()
                    : 'N/A'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Installation Date</Text>
                <Text style={styles.detailVal}>
                  {selectedAsset?.installationDate
                    ? new Date(
                        selectedAsset.installationDate
                      ).toLocaleDateString()
                    : 'N/A'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Warranty</Text>
                <Text style={styles.detailVal}>{selectedAsset?.warranty}</Text>
              </View>

              {/* Repair History */}
              <Text style={styles.historySectionTitle}>
                Repair History ({selectedAsset?.repairHistory?.length || 0})
              </Text>
              {selectedAsset?.repairHistory?.length > 0 ? (
                selectedAsset.repairHistory.map((rep, idx) => (
                  <View key={rep._id || idx} style={styles.historyBox}>
                    <View style={styles.historyTop}>
                      <Text style={styles.historyBold}>
                        {rep.issueDescription}
                      </Text>
                      <Text style={styles.historyCost}>₹{rep.repairCost}</Text>
                    </View>
                    <Text style={styles.historyMeta}>
                      By {rep.repairedBy} •{' '}
                      {new Date(rep.repairDate).toLocaleDateString()}
                    </Text>
                    {rep.remarks ? (
                      <Text style={styles.historyRemarks}>{rep.remarks}</Text>
                    ) : null}
                  </View>
                ))
              ) : (
                <Text style={styles.emptyHistory}>No repairs recorded.</Text>
              )}

              {/* Replacement History */}
              <Text style={styles.historySectionTitle}>
                Replacement History (
                {selectedAsset?.replacementHistory?.length || 0})
              </Text>
              {selectedAsset?.replacementHistory?.length > 0 ? (
                selectedAsset.replacementHistory.map((rep, idx) => (
                  <View key={rep._id || idx} style={styles.replaceBox}>
                    <View style={styles.historyTop}>
                      <Text style={styles.historyBold}>
                        {rep.oldAssetDetails?.assetId} ➔{' '}
                        {rep.newAssetDetails?.assetId}
                      </Text>
                      <Text style={styles.historyCost}>
                        ₹{rep.replacementCost}
                      </Text>
                    </View>
                    <Text style={styles.historyMeta}>
                      Reason: {rep.replacementReason}
                    </Text>
                    <Text style={styles.historyMeta}>
                      Staff Responsible: {rep.staffResponsible} •{' '}
                      {new Date(rep.replacementDate).toLocaleDateString()}
                    </Text>
                    <Text style={styles.historyRemarks}>
                      Old: {rep.oldAssetDetails?.itemName} ({rep.oldAssetDetails?.condition})
                      {'\n'}New: {rep.newAssetDetails?.itemName} ({rep.newAssetDetails?.warranty})
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyHistory}>
                  No replacement history recorded.
                </Text>
              )}

              {(isAdmin || isMaintenance) &&
              selectedAsset?.workingStatus !== 'Retired' ? (
                <View style={styles.modalActionsRow}>
                  <CustomButton
                    title="Log Repair"
                    variant="outline"
                    onPress={() => openRepairModal(selectedAsset)}
                    style={{ flex: 1 }}
                  />
                  {isAdmin ? (
                    <CustomButton
                      title="Replace Asset"
                      onPress={() => openReplacementModal(selectedAsset)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ADD ASSET MODAL (Admin) */}
      <Modal
        visible={isAddModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsAddModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Room Asset</Text>
              <TouchableOpacity onPress={() => setIsAddModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.typeLabel}>Asset Category</Text>
              <View style={styles.typeChips}>
                {CREATE_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.typeChip,
                        active && styles.typeChipActive,
                      ]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.typeChipText,
                          active && styles.typeChipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <CustomInput
                label="Asset ID"
                placeholder="e.g. AST-FAN-104B-02"
                value={assetId}
                onChangeText={setAssetId}
                autoCapitalize="characters"
              />
              <CustomInput
                label="Item Name"
                placeholder="e.g. Havells Ceiling Fan"
                value={itemName}
                onChangeText={setItemName}
              />
              <CustomInput
                label="Room Number"
                placeholder="e.g. 104-B"
                value={roomNumber}
                onChangeText={setRoomNumber}
              />
              <CustomInput
                label="Warranty"
                placeholder="e.g. 2 Years Manufacturer Warranty"
                value={warranty}
                onChangeText={setWarranty}
              />
              <CustomButton
                title="Save Asset"
                onPress={handleCreateAsset}
                loading={isSubmitting}
                style={{ marginTop: 8 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* REGISTER REPLACEMENT MODAL (Admin) */}
      <Modal
        visible={!!replaceTarget}
        animationType="slide"
        transparent
        onRequestClose={() => setReplaceTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Register Replacement</Text>
                <Text style={styles.modalSub}>
                  Retires old asset & installs new replacement
                </Text>
              </View>
              <TouchableOpacity onPress={() => setReplaceTarget(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.oldSummaryBox}>
                <Text style={styles.oldSummaryTitle}>Old Asset Details</Text>
                <Text style={styles.oldSummaryText}>
                  {replaceTarget?.assetId} • {replaceTarget?.itemName} (Room{' '}
                  {replaceTarget?.roomNumber})
                </Text>
              </View>

              <CustomInput
                label="New Asset ID"
                placeholder="e.g. AST-FAN-104B-02"
                value={newAssetId}
                onChangeText={setNewAssetId}
                autoCapitalize="characters"
              />
              <CustomInput
                label="New Asset Item Name"
                placeholder="e.g. Crompton Energion Fan"
                value={newItemName}
                onChangeText={setNewItemName}
              />
              <CustomInput
                label="New Warranty"
                placeholder="2 Years Replacement Warranty"
                value={newWarranty}
                onChangeText={setNewWarranty}
              />
              <CustomInput
                label="Replacement Reason"
                placeholder="e.g. Motor burnt out beyond repair"
                value={replacementReason}
                onChangeText={setReplacementReason}
              />
              <View style={styles.twoCol}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <CustomInput
                    label="Replacement Cost (₹)"
                    placeholder="2200"
                    value={replacementCost}
                    onChangeText={setReplacementCost}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <CustomInput
                    label="Staff Responsible"
                    placeholder="e.g. Robert Fixer"
                    value={staffResponsible}
                    onChangeText={setStaffResponsible}
                  />
                </View>
              </View>

              <CustomButton
                title="Confirm Replacement"
                onPress={handleRegisterReplacement}
                loading={isSubmitting}
                style={{ marginTop: 8 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* LOG REPAIR MODAL (Admin / Maintenance) */}
      <Modal
        visible={!!repairTarget}
        animationType="slide"
        transparent
        onRequestClose={() => setRepairTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Log Repair Record</Text>
                <Text style={styles.modalSub}>
                  {repairTarget?.assetId} • {repairTarget?.itemName}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setRepairTarget(null)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <CustomInput
                label="Issue Description"
                placeholder="e.g. Replaced fan capacitor"
                value={issueDescription}
                onChangeText={setIssueDescription}
              />
              <CustomInput
                label="Repair Cost (₹)"
                placeholder="250"
                value={repairCost}
                onChangeText={setRepairCost}
                keyboardType="numeric"
              />
              <CustomInput
                label="Repaired By (Staff Name)"
                placeholder="e.g. Robert Fixer"
                value={repairedBy}
                onChangeText={setRepairedBy}
              />
              <CustomInput
                label="Remarks"
                placeholder="Tested and running smoothly"
                value={repairRemarks}
                onChangeText={setRepairRemarks}
              />
              <CustomButton
                title="Save Repair Record"
                onPress={handleLogRepair}
                loading={isSubmitting}
                style={{ marginTop: 8 }}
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
    marginBottom: 16,
    gap: 10,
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
    backgroundColor: colors.roleAdmin,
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
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiVal: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  kpiLab: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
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
  seedCard: {
    backgroundColor: '#F5F3FF',
    borderColor: '#DDD6FE',
  },
  seedTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.roleAdmin,
    marginBottom: 4,
  },
  seedSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  assetCard: {
    marginVertical: 6,
  },
  damagedCardBorder: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FFFBFB',
  },
  retiredCard: {
    opacity: 0.72,
  },
  assetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  assetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  catIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assetName: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  assetId: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  historyCount: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  adminActionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  smallActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 5,
  },
  replaceHighlightBtn: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  smallActionText: {
    fontSize: 12,
    fontWeight: typography.fontWeights.semibold,
    color: colors.primaryLight,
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
  modalSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  detailVal: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  historySectionTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  historyBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
  },
  replaceBox: {
    backgroundColor: '#F5F3FF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    marginBottom: 8,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  historyBold: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    flex: 1,
  },
  historyCost: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  historyMeta: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  historyRemarks: {
    fontSize: 11,
    color: colors.textPrimary,
    marginTop: 4,
  },
  emptyHistory: {
    fontSize: typography.fontSizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    marginBottom: 10,
  },
  typeLabel: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.medium,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  typeChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  typeChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: colors.border,
  },
  typeChipActive: {
    backgroundColor: colors.roleAdmin,
    borderColor: colors.roleAdmin,
  },
  typeChipText: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeights.medium,
  },
  typeChipTextActive: {
    color: '#FFFFFF',
    fontWeight: typography.fontWeights.semibold,
  },
  oldSummaryBox: {
    backgroundColor: colors.dangerLight,
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  oldSummaryTitle: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: colors.danger,
    textTransform: 'uppercase',
  },
  oldSummaryText: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  twoCol: {
    flexDirection: 'row',
  },
});

export default AssetManagementScreen;
