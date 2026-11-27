import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, SHADOWS } from '../../constants/spacing';

const SampleDataBanner = ({ visible, loading, onLoadSample, onDismiss }) => {
  const theme = useThemeColors();

  if (!visible) return null;

  return (
    <View
      style={[
        styles.banner,
        SHADOWS.soft,
        {
          backgroundColor: theme.accentLight,
          borderColor: theme.isDark ? theme.border : '#BFDBFE',
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.titleRow}>
          <Ionicons name="sparkles-outline" size={18} color={theme.primary} />
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            Try with Sample Hostel Data
          </Text>
        </View>

        <TouchableOpacity
          style={styles.dismissBtn}
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss sample data banner"
        >
          <Ionicons name="close" size={18} color={theme.textMuted} />
        </TouchableOpacity>
      </View>

      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Populate room details, mess menu, notices, dues, and complaints in one tap.
      </Text>

      <TouchableOpacity
        style={[
          styles.loadBtn,
          { backgroundColor: theme.primary, opacity: loading ? 0.75 : 1 },
        ]}
        onPress={onLoadSample}
        disabled={loading}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Load sample hostel data"
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <>
            <Ionicons name="cloud-download-outline" size={16} color="#FFFFFF" />
            <Text style={styles.loadBtnText}>Load Sample Data</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  dismissBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -SPACING.xs,
    marginTop: -SPACING.xs,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SPACING.sm,
  },
  loadBtn: {
    minHeight: 44,
    borderRadius: RADII.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
  },
  loadBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default SampleDataBanner;
