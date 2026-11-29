import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInDown,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useDispatch, useSelector } from 'react-redux';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, SHADOWS } from '../../constants/spacing';
import {
  fetchMonthlyReport,
  clearReportData,
} from '../../store/slices/adminSlice';
import HoneycombLoader from '../common/HoneycombLoader';

const REPORT_TYPES = [
  {
    key: 'fees',
    label: 'Fee Collection',
    subtitle: 'Dues, paid & pending',
    icon: 'wallet-outline',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.14)',
  },
  {
    key: 'mess',
    label: 'Mess Expenses',
    subtitle: 'Groceries, gas & staff',
    icon: 'restaurant-outline',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.14)',
  },
  {
    key: 'assets',
    label: 'Asset Costs',
    subtitle: 'Replacements & repairs',
    icon: 'construct-outline',
    color: '#7C3AED',
    bg: 'rgba(124, 58, 237, 0.14)',
  },
  {
    key: 'attendance',
    label: 'Attendance',
    subtitle: 'Student monthly %',
    icon: 'calendar-outline',
    color: '#0EA5E9',
    bg: 'rgba(14, 165, 233, 0.14)',
  },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const escapeCsvCell = (value) => {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const buildCsvContent = (columns, rows) => {
  const headerLine = columns.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
};

const AnimatedScalePressable = ({
  onPress,
  disabled,
  style,
  accessibilityLabel,
  accessibilityRole = 'button',
  children,
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        if (!disabled) {
          scale.value = withSpring(0.97, { damping: 16, stiffness: 300 });
        }
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 300 });
      }}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>
    </Pressable>
  );
};

const ExportReportsModal = ({ visible, onClose }) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { reportData, reportLoading, reportError } = useSelector(
    (state) => state.admin
  );

  const now = useMemo(() => new Date(), []);
  const [selectedType, setSelectedType] = useState('fees');
  const [year, setYear] = useState(now.getFullYear());
  const [monthIndex, setMonthIndex] = useState(now.getMonth());
  const [isExporting, setIsExporting] = useState(false);

  const monthKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const monthLabel = `${MONTH_NAMES[monthIndex]} ${year}`;

  useEffect(() => {
    if (visible) {
      dispatch(fetchMonthlyReport({ type: selectedType, month: monthKey }));
    } else {
      dispatch(clearReportData());
    }
  }, [visible, selectedType, monthKey, dispatch]);

  const handleStepMonth = (delta) => {
    let nextMonth = monthIndex + delta;
    let nextYear = year;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setMonthIndex(nextMonth);
    setYear(nextYear);
  };

  const handleExportCsv = async () => {
    if (!reportData || !reportData.columns) return;

    if (!reportData.rows || reportData.rows.length === 0) {
      Alert.alert(
        'No Data to Export',
        `There are no ${reportData.title.toLowerCase()} records for ${monthLabel}.`
      );
      return;
    }

    setIsExporting(true);
    try {
      const csv = buildCsvContent(reportData.columns, reportData.rows);
      const filename = `hostel-${selectedType}-report-${monthKey}.csv`;

      if (Platform.OS === 'web') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        Alert.alert('Report Downloaded', `${filename} has been downloaded.`);
        return;
      }

      const file = new File(Paths.cache, filename);
      file.create({ overwrite: true });
      file.write(csv);

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        Alert.alert(
          'Sharing Unavailable',
          `CSV saved to cache as ${filename}, but sharing is not supported on this device.`
        );
        return;
      }

      await Sharing.shareAsync(file.uri, {
        mimeType: 'text/csv',
        dialogTitle: `Share ${reportData.title} (${monthLabel})`,
        UTI: 'public.comma-separated-values-text',
      });
    } catch (error) {
      console.error('[ExportReportsModal] Export error:', error);
      Alert.alert(
        'Export Failed',
        error?.message || 'Unable to generate or share the CSV report.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const activeConfig =
    REPORT_TYPES.find((r) => r.key === selectedType) || REPORT_TYPES[0];
  const previewRows = reportData?.rows?.slice(0, 3) || [];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        {/* Header */}
        <LinearGradient
          colors={['#2E1065', '#6D28D9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerEyebrow}>ADMIN ANALYTICS</Text>
              <Text style={styles.headerTitle}>Monthly Reports</Text>
            </View>
            <AnimatedScalePressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close Monthly Reports"
            >
              <Ionicons name="close" size={22} color="#FFFFFF" />
            </AnimatedScalePressable>
          </View>
          <Text style={styles.headerSub}>
            Preview hostel records and export clean CSV sheets for sharing.
          </Text>
        </LinearGradient>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Month Stepper */}
          <Animated.View
            entering={FadeInDown.duration(280).delay(40)}
            style={[
              styles.monthBar,
              {
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
              SHADOWS.soft,
            ]}
          >
            <AnimatedScalePressable
              onPress={() => handleStepMonth(-1)}
              style={[
                styles.monthNavBtn,
                { backgroundColor: theme.surfaceAlt },
              ]}
              accessibilityLabel="Previous month"
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={theme.textPrimary}
              />
            </AnimatedScalePressable>

            <View style={styles.monthCenter}>
              <Ionicons
                name="calendar-clear-outline"
                size={16}
                color={theme.roleAdmin}
              />
              <Text style={[styles.monthText, { color: theme.textPrimary }]}>
                {monthLabel}
              </Text>
            </View>

            <AnimatedScalePressable
              onPress={() => handleStepMonth(1)}
              style={[
                styles.monthNavBtn,
                { backgroundColor: theme.surfaceAlt },
              ]}
              accessibilityLabel="Next month"
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.textPrimary}
              />
            </AnimatedScalePressable>
          </Animated.View>

          {/* Report Type Grid */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            SELECT REPORT TYPE
          </Text>
          <View style={styles.typeGrid}>
            {REPORT_TYPES.map((item, idx) => {
              const isSelected = item.key === selectedType;
              return (
                <Animated.View
                  key={item.key}
                  entering={FadeInDown.duration(300).delay(80 + idx * 45)}
                  style={styles.typeGridItem}
                >
                  <AnimatedScalePressable
                    onPress={() => setSelectedType(item.key)}
                    accessibilityLabel={`Select ${item.label} report`}
                    style={[
                      styles.typeCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: isSelected ? item.color : theme.border,
                        borderWidth: isSelected ? 1.8 : 1,
                      },
                      SHADOWS.soft,
                    ]}
                  >
                    <View
                      style={[
                        styles.typeIconWrap,
                        { backgroundColor: item.bg },
                      ]}
                    >
                      <Ionicons name={item.icon} size={20} color={item.color} />
                    </View>
                    <Text
                      style={[styles.typeTitle, { color: theme.textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                    <Text
                      style={[styles.typeSub, { color: theme.textMuted }]}
                      numberOfLines={1}
                    >
                      {item.subtitle}
                    </Text>
                  </AnimatedScalePressable>
                </Animated.View>
              );
            })}
          </View>

          {/* Preview Section */}
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            REPORT PREVIEW
          </Text>

          {reportLoading ? (
            <View
              style={[
                styles.previewCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <HoneycombLoader
                size={15}
                color={activeConfig.color}
                label={`Aggregating ${activeConfig.label.toLowerCase()}...`}
              />
            </View>
          ) : reportError ? (
            <View
              style={[
                styles.previewCard,
                { backgroundColor: theme.card, borderColor: theme.danger },
              ]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={26}
                color={theme.danger}
              />
              <Text style={[styles.errorText, { color: theme.dangerText }]}>
                {reportError}
              </Text>
            </View>
          ) : reportData ? (
            <Animated.View
              entering={FadeIn.duration(260)}
              style={[
                styles.previewCard,
                { backgroundColor: theme.card, borderColor: theme.border },
                SHADOWS.soft,
              ]}
            >
              <View style={styles.summaryRow}>
                <View style={styles.summaryBox}>
                  <Text
                    style={[styles.summaryLabel, { color: theme.textMuted }]}
                  >
                    {reportData.summary?.primaryLabel || 'Summary'}
                  </Text>
                  <Text
                    style={[
                      styles.summaryValue,
                      { color: activeConfig.color },
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {reportData.summary?.primaryValue || '0'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.summaryDivider,
                    { backgroundColor: theme.border },
                  ]}
                />

                <View style={styles.summaryBox}>
                  <Text
                    style={[styles.summaryLabel, { color: theme.textMuted }]}
                  >
                    {reportData.summary?.secondaryLabel || 'Records'}
                  </Text>
                  <Text
                    style={[
                      styles.summaryValueSmall,
                      { color: theme.textPrimary },
                    ]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {reportData.summary?.secondaryValue || '0'}
                  </Text>
                </View>
              </View>

              {previewRows.length > 0 ? (
                <View
                  style={[
                    styles.tablePreview,
                    {
                      backgroundColor: theme.surfaceAlt,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.tableCaption,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Sample Rows ({previewRows.length} of{' '}
                    {reportData.rows.length})
                  </Text>
                  {previewRows.map((row, rIdx) => (
                    <View
                      key={rIdx}
                      style={[
                        styles.previewRowItem,
                        rIdx < previewRows.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.previewRowTitle,
                          { color: theme.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {String(row[0] ?? '-')}
                        {row[2] ? ` • ${row[2]}` : ''}
                      </Text>
                      <Text
                        style={[
                          styles.previewRowMeta,
                          { color: theme.textSecondary },
                        ]}
                        numberOfLines={1}
                      >
                        {reportData.columns?.[1]}: {String(row[1] ?? '-')} •{' '}
                        {reportData.columns?.[reportData.columns.length - 1]}:{' '}
                        {String(row[row.length - 1] ?? '-')}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View
                  style={[
                    styles.emptyBox,
                    { backgroundColor: theme.surfaceAlt },
                  ]}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={24}
                    color={theme.textMuted}
                  />
                  <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                    No {activeConfig.label.toLowerCase()} records found for{' '}
                    {monthLabel}.
                  </Text>
                </View>
              )}
            </Animated.View>
          ) : null}
        </ScrollView>

        {/* Bottom Export Action */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
            },
          ]}
        >
          <AnimatedScalePressable
            onPress={handleExportCsv}
            disabled={
              isExporting ||
              reportLoading ||
              !reportData?.rows ||
              reportData.rows.length === 0
            }
            accessibilityLabel={`Export ${activeConfig.label} CSV for ${monthLabel}`}
            style={[
              styles.exportBtn,
              {
                backgroundColor:
                  !reportData?.rows || reportData.rows.length === 0
                    ? theme.borderDark
                    : theme.roleAdmin,
              },
              SHADOWS.medium,
            ]}
          >
            {isExporting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Ionicons name="share-outline" size={20} color="#FFFFFF" />
            )}
            <Text style={styles.exportBtnText}>
              {isExporting
                ? 'Preparing CSV...'
                : `Export & Share CSV (${reportData?.rows?.length || 0})`}
            </Text>
          </AnimatedScalePressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerEyebrow: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    marginTop: 6,
  },
  closeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.xs,
    borderRadius: RADII.lg,
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  monthNavBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthText: {
    fontSize: 16,
    fontWeight: '700',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  typeGridItem: {
    width: '48.5%',
    marginBottom: SPACING.sm,
  },
  typeCard: {
    borderRadius: RADII.lg,
    padding: SPACING.md,
    minHeight: 112,
  },
  typeIconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  typeTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  typeSub: {
    fontSize: 12,
    marginTop: 2,
  },
  previewCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    minHeight: 130,
    justifyContent: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryBox: {
    flex: 1,
    paddingHorizontal: 4,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    marginHorizontal: SPACING.sm,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  summaryValueSmall: {
    fontSize: 15,
    fontWeight: '700',
  },
  tablePreview: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  tableCaption: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  previewRowItem: {
    paddingVertical: 7,
  },
  previewRowTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  previewRowMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  emptyBox: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    padding: SPACING.md,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
  },
  exportBtn: {
    minHeight: 50,
    borderRadius: RADII.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: SPACING.md,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default ExportReportsModal;
