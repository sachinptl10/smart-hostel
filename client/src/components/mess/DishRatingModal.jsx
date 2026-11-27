import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../constants/colors';
import { SPACING, RADII, TYPE_SCALE } from '../../constants/spacing';
import { submitFeedbackThunk } from '../../store/slices/messSlice';
import CustomInput from '../common/CustomInput';
import CustomButton from '../common/CustomButton';

const AnimatedStar = ({ filled, onPress }) => {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(1.25, { damping: 8, stiffness: 300 }, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={styles.starHitbox}
      accessibilityRole="button"
      accessibilityLabel={`Rate ${filled ? 'selected' : 'unselected'} star`}
    >
      <Animated.View style={animStyle}>
        <Ionicons
          name={filled ? 'star' : 'star-outline'}
          size={34}
          color={filled ? '#F59E0B' : '#94A3B8'}
        />
      </Animated.View>
    </Pressable>
  );
};

const DishRatingModal = ({
  visible,
  onClose,
  mealType = 'Lunch',
  dishes = [],
  menuDate = '',
}) => {
  const dispatch = useDispatch();
  const theme = useThemeColors();
  const { isSubmitting } = useSelector((state) => state.mess);

  const [selectedDish, setSelectedDish] = useState(dishes[0] || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (visible) {
      setSelectedDish(dishes[0] || '');
      setRating(5);
      setComment('');
    }
  }, [visible, dishes]);

  const handleSubmit = async () => {
    if (!comment.trim()) {
      Alert.alert('Validation Error', 'Please add a short review comment');
      return;
    }

    try {
      await dispatch(
        submitFeedbackThunk({
          mealType,
          dishName: selectedDish,
          menuDate,
          rating,
          comment: comment.trim(),
        })
      ).unwrap();
      onClose();
      Alert.alert('Thank you!', 'Your dish rating has been submitted.');
    } catch (err) {
      Alert.alert('Error', err || 'Failed to submit dish rating');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
        <View style={[styles.card, { backgroundColor: theme.surface }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Rate {mealType} Dish
              </Text>
              <Text style={[styles.sub, { color: theme.textSecondary }]}>
                Help improve hostel food quality
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close rating modal"
            >
              <Ionicons name="close" size={24} color={theme.textPrimary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {dishes.length > 0 ? (
              <>
                <Text style={[styles.label, { color: theme.textPrimary }]}>
                  Select Dish
                </Text>
                <View style={styles.chipsWrap}>
                  {dishes.map((dish) => {
                    const active = selectedDish === dish;
                    return (
                      <Pressable
                        key={dish}
                        style={({ pressed }) => [
                          styles.chip,
                          {
                            backgroundColor: active
                              ? theme.primary
                              : theme.surfaceAlt,
                            borderColor: active
                              ? theme.primary
                              : theme.border,
                          },
                          pressed && { transform: [{ scale: 0.97 }] },
                        ]}
                        onPress={() => setSelectedDish(dish)}
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${dish}`}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            {
                              color: active ? '#FFFFFF' : theme.textSecondary,
                            },
                          ]}
                        >
                          {dish}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            <Text style={[styles.label, { color: theme.textPrimary }]}>
              Tap Stars to Rate
            </Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <AnimatedStar
                  key={s}
                  filled={s <= rating}
                  onPress={() => setRating(s)}
                />
              ))}
            </View>

            <CustomInput
              label="Your Review"
              placeholder="Taste, freshness, portion size..."
              value={comment}
              onChangeText={setComment}
              multiline
            />

            <CustomButton
              title="Submit Dish Rating"
              onPress={handleSubmit}
              loading={isSubmitting}
              style={{ marginTop: 6 }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPE_SCALE.title,
  },
  sub: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: SPACING.md,
  },
  starHitbox: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default DishRatingModal;
