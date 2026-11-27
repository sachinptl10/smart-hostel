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
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography } from '../constants/colors';
import {
  fetchMessOverview,
  upsertDayMenuThunk,
  addMessExpenseThunk,
  submitFeedbackThunk,
  seedMessDataThunk,
} from '../store/slices/messSlice';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import CustomInput from '../components/common/CustomInput';
import CustomButton from '../components/common/CustomButton';
import MealOptInCard from '../components/mess/MealOptInCard';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const JS_DAY_MAP = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MEAL_TYPES = ['Overall', 'Breakfast', 'Lunch', 'Snacks', 'Dinner'];

const MessManagementScreen = () => {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);
  const {
    todayMenu,
    weeklyMenu,
    messExpenses,
    feedbacks,
    averageRating,
    dishStats,
    isLoading,
    isSubmitting,
  } = useSelector((state) => state.mess);

  const isAdmin = role === 'admin';
  const [activeTab, setActiveTab] = useState('menu'); // 'menu' | 'expenses' | 'feedback'
  const [selectedDay, setSelectedDay] = useState(
    JS_DAY_MAP[new Date().getDay()]
  );

  // Edit Menu Modal (Admin)
  const [isEditMenuOpen, setIsEditMenuOpen] = useState(false);
  const [breakfast, setBreakfast] = useState('');
  const [lunch, setLunch] = useState('');
  const [snacks, setSnacks] = useState('');
  const [dinner, setDinner] = useState('');
  const [specialNote, setSpecialNote] = useState('');

  // Add Mess Expense Modal (Admin)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [month, setMonth] = useState('December 2026');
  const [groceriesCost, setGroceriesCost] = useState('');
  const [vegetablesDairyCost, setVegetablesDairyCost] = useState('');
  const [gasFuelCost, setGasFuelCost] = useState('');
  const [staffCost, setStaffCost] = useState('');
  const [expenseNotes, setExpenseNotes] = useState('');

  // Feedback Modal
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [mealType, setMealType] = useState('Overall');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  useEffect(() => {
    dispatch(fetchMessOverview());
  }, [dispatch]);

  const selectedDayMenu = weeklyMenu.find((m) => m.dayOfWeek === selectedDay);

  const openEditMenu = () => {
    setBreakfast(selectedDayMenu?.breakfast || '');
    setLunch(selectedDayMenu?.lunch || '');
    setSnacks(selectedDayMenu?.snacks || '');
    setDinner(selectedDayMenu?.dinner || '');
    setSpecialNote(selectedDayMenu?.specialNote || '');
    setIsEditMenuOpen(true);
  };

  const handleSaveMenu = async () => {
    if (!breakfast.trim() || !lunch.trim() || !snacks.trim() || !dinner.trim()) {
      Alert.alert('Validation Error', 'All four meal fields are required');
      return;
    }
    try {
      await dispatch(
        upsertDayMenuThunk({
          dayOfWeek: selectedDay,
          menuData: {
            breakfast: breakfast.trim(),
            lunch: lunch.trim(),
            snacks: snacks.trim(),
            dinner: dinner.trim(),
            specialNote: specialNote.trim(),
          },
        })
      ).unwrap();
      setIsEditMenuOpen(false);
      Alert.alert('Success', `${selectedDay} menu updated.`);
    } catch (err) {
      Alert.alert('Error', err || 'Could not update menu');
    }
  };

  const handleAddExpense = async () => {
    if (!month.trim()) {
      Alert.alert('Validation Error', 'Month is required');
      return;
    }
    try {
      await dispatch(
        addMessExpenseThunk({
          month: month.trim(),
          groceriesCost: Number(groceriesCost) || 0,
          vegetablesDairyCost: Number(vegetablesDairyCost) || 0,
          gasFuelCost: Number(gasFuelCost) || 0,
          staffCost: Number(staffCost) || 0,
          notes: expenseNotes.trim(),
        })
      ).unwrap();
      setIsExpenseModalOpen(false);
      setGroceriesCost('');
      setVegetablesDairyCost('');
      setGasFuelCost('');
      setStaffCost('');
      setExpenseNotes('');
      Alert.alert('Success', 'Monthly mess expense recorded.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not save mess expense');
    }
  };

  const handleSubmitFeedback = async () => {
    if (!comment.trim()) {
      Alert.alert('Validation Error', 'Please write a short comment');
      return;
    }
    try {
      await dispatch(
        submitFeedbackThunk({
          mealType,
          rating,
          comment: comment.trim(),
        })
      ).unwrap();
      setIsFeedbackOpen(false);
      setComment('');
      setRating(5);
      Alert.alert('Thank You!', 'Your mess feedback has been recorded.');
    } catch (err) {
      Alert.alert('Error', err || 'Could not submit feedback');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => dispatch(fetchMessOverview())}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.screenTitle}>Mess Management</Text>
            <Text style={styles.screenSub}>
              Daily & Weekly Menu, Expenses & Feedback
            </Text>
          </View>
        </View>

        {/* 3-Tab Segmented Control */}
        <View style={styles.segmentContainer}>
          {[
            { key: 'menu', label: 'Menu', icon: 'restaurant-outline' },
            { key: 'expenses', label: 'Expenses', icon: 'receipt-outline' },
            { key: 'feedback', label: 'Feedback', icon: 'star-outline' },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* TAB 1: DAILY & WEEKLY MENU */}
        {activeTab === 'menu' ? (
          <View>
            <MealOptInCard mode="admin" />

            {todayMenu ? (
              <View style={styles.todayBanner}>
                <Ionicons name="today-outline" size={16} color={colors.primary} />
                <Text style={styles.todayBannerText}>
                  Today ({todayMenu.dayOfWeek}): {todayMenu.lunch}
                </Text>
              </View>
            ) : null}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 6 }}
            >
              {DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <TouchableOpacity
                    key={day}
                    style={[styles.dayPill, active && styles.dayPillActive]}
                    onPress={() => setSelectedDay(day)}
                  >
                    <Text
                      style={[
                        styles.dayPillText,
                        active && styles.dayPillTextActive,
                      ]}
                    >
                      {day.slice(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {isAdmin ? (
              <CustomButton
                title={`Edit ${selectedDay} Menu`}
                variant="outline"
                iconName="create-outline"
                onPress={openEditMenu}
                style={{ marginTop: 10, marginBottom: 6, height: 42 }}
              />
            ) : null}

            {selectedDayMenu ? (
              <Card style={{ marginTop: 8 }}>
                <View style={styles.menuCardTop}>
                  <Text style={styles.menuDayTitle}>
                    {selectedDayMenu.dayOfWeek} Menu
                  </Text>
                  {selectedDayMenu.specialNote ? (
                    <StatusBadge label={selectedDayMenu.specialNote} />
                  ) : null}
                </View>

                <MealBlock label="Breakfast" items={selectedDayMenu.breakfast} />
                <MealBlock label="Lunch" items={selectedDayMenu.lunch} />
                <MealBlock label="Snacks" items={selectedDayMenu.snacks} />
                <MealBlock
                  label="Dinner"
                  items={selectedDayMenu.dinner}
                  isLast
                />
              </Card>
            ) : (
              <Card>
                <Text style={styles.emptyText}>
                  No menu set for {selectedDay} yet.
                </Text>
              </Card>
            )}
          </View>
        ) : null}

        {/* TAB 2: MONTHLY MESS EXPENSES */}
        {activeTab === 'expenses' ? (
          <View>
            {isAdmin ? (
              <CustomButton
                title="Add Monthly Mess Expense"
                iconName="add-circle-outline"
                onPress={() => setIsExpenseModalOpen(true)}
                style={{ marginBottom: 12 }}
              />
            ) : null}

            {messExpenses.length === 0 && !isLoading ? (
              <Card style={styles.seedCard}>
                <Text style={styles.seedTitle}>No Mess Expenses Recorded</Text>
                <Text style={styles.seedSub}>
                  Load sample monthly mess expenses and feedback for quick testing.
                </Text>
                <CustomButton
                  title="Load Sample Mess Data"
                  iconName="cloud-download-outline"
                  onPress={() => dispatch(seedMessDataThunk())}
                />
              </Card>
            ) : (
              messExpenses.map((exp) => (
                <Card key={exp._id} style={{ marginVertical: 6 }}>
                  <View style={styles.expTop}>
                    <Text style={styles.expMonth}>{exp.month}</Text>
                    <Text style={styles.expTotal}>
                      ₹{exp.totalCost.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.divider} />
                  <ExpenseLine label="Groceries & Staples" value={exp.groceriesCost} />
                  <ExpenseLine
                    label="Vegetables & Dairy"
                    value={exp.vegetablesDairyCost}
                  />
                  <ExpenseLine label="Gas & Fuel" value={exp.gasFuelCost} />
                  <ExpenseLine label="Mess Staff Salaries" value={exp.staffCost} />
                  {exp.notes ? (
                    <Text style={styles.expNotes}>Note: {exp.notes}</Text>
                  ) : null}
                </Card>
              ))
            )}
          </View>
        ) : null}

        {/* TAB 3: FEEDBACK */}
        {activeTab === 'feedback' ? (
          <View>
            <Card style={styles.ratingHero}>
              <View>
                <Text style={styles.ratingLabel}>Average Mess Rating</Text>
                <Text style={styles.ratingValue}>
                  {averageRating > 0 ? `${averageRating} / 5.0` : 'No Ratings'}
                </Text>
              </View>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Ionicons
                    key={s}
                    name={s <= Math.round(averageRating) ? 'star' : 'star-outline'}
                    size={22}
                    color={colors.warning}
                  />
                ))}
              </View>
            </Card>

            <CustomButton
              title="Submit Food Feedback"
              iconName="chatbox-ellipses-outline"
              onPress={() => setIsFeedbackOpen(true)}
              style={{ marginVertical: 10 }}
            />

            {dishStats?.topDishes?.length > 0 ? (
              <Card style={{ marginVertical: 6 }}>
                <Text style={styles.dishStatsHeading}>
                  Top-Rated Dishes
                </Text>
                {dishStats.topDishes.map((d) => (
                  <View key={`top-${d.dishName}`} style={styles.dishStatRow}>
                    <Text style={styles.dishStatName}>{d.dishName}</Text>
                    <Text style={styles.dishStatScore}>
                      ⭐ {d.avgRating} ({d.count})
                    </Text>
                  </View>
                ))}
                {dishStats.lowestDishes?.length > 0 ? (
                  <>
                    <View style={styles.divider} />
                    <Text
                      style={[
                        styles.dishStatsHeading,
                        { color: colors.danger },
                      ]}
                    >
                      Needs Improvement
                    </Text>
                    {dishStats.lowestDishes.map((d) => (
                      <View
                        key={`low-${d.dishName}`}
                        style={styles.dishStatRow}
                      >
                        <Text style={styles.dishStatName}>{d.dishName}</Text>
                        <Text
                          style={[
                            styles.dishStatScore,
                            { color: colors.danger },
                          ]}
                        >
                          ⭐ {d.avgRating} ({d.count})
                        </Text>
                      </View>
                    ))}
                  </>
                ) : null}
              </Card>
            ) : null}

            {feedbacks.length > 0 ? (
              feedbacks.map((fb) => (
                <Card key={fb._id} style={{ marginVertical: 6 }}>
                  <View style={styles.fbTop}>
                    <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                      <StatusBadge label={fb.mealType} />
                      {fb.dishName ? (
                        <View style={styles.dishTag}>
                          <Text style={styles.dishTagText}>{fb.dishName}</Text>
                        </View>
                      ) : null}
                    </View>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Ionicons
                          key={s}
                          name={s <= fb.rating ? 'star' : 'star-outline'}
                          size={14}
                          color={colors.warning}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.fbComment}>{fb.comment}</Text>
                  <Text style={styles.fbAuthor}>
                    — {fb.student?.name || 'Resident'} •{' '}
                    {new Date(fb.createdAt).toLocaleDateString()}
                  </Text>
                </Card>
              ))
            ) : (
              <Card>
                <Text style={styles.emptyText}>No feedback submitted yet.</Text>
              </Card>
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* EDIT DAY MENU MODAL (Admin) */}
      <Modal
        visible={isEditMenuOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsEditMenuOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit {selectedDay} Menu</Text>
              <TouchableOpacity onPress={() => setIsEditMenuOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <CustomInput
                label="Breakfast"
                value={breakfast}
                onChangeText={setBreakfast}
                placeholder="e.g. Poha, Tea, Boiled Eggs"
              />
              <CustomInput
                label="Lunch"
                value={lunch}
                onChangeText={setLunch}
                placeholder="e.g. Dal, Rice, Mix Veg, Roti"
              />
              <CustomInput
                label="Evening Snacks"
                value={snacks}
                onChangeText={setSnacks}
                placeholder="e.g. Samosa & Chai"
              />
              <CustomInput
                label="Dinner"
                value={dinner}
                onChangeText={setDinner}
                placeholder="e.g. Paneer Butter Masala, Roti, Rice"
              />
              <CustomInput
                label="Special Note (Optional)"
                value={specialNote}
                onChangeText={setSpecialNote}
                placeholder="e.g. Sunday Special Feast"
              />
              <CustomButton
                title="Save Menu"
                onPress={handleSaveMenu}
                loading={isSubmitting}
                style={{ marginTop: 6 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ADD MESS EXPENSE MODAL (Admin) */}
      <Modal
        visible={isExpenseModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsExpenseModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record Mess Expense</Text>
              <TouchableOpacity onPress={() => setIsExpenseModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <CustomInput
                label="Month"
                value={month}
                onChangeText={setMonth}
                placeholder="e.g. December 2026"
              />
              <CustomInput
                label="Groceries & Staples (₹)"
                value={groceriesCost}
                onChangeText={setGroceriesCost}
                keyboardType="numeric"
                placeholder="40000"
              />
              <CustomInput
                label="Vegetables & Dairy (₹)"
                value={vegetablesDairyCost}
                onChangeText={setVegetablesDairyCost}
                keyboardType="numeric"
                placeholder="25000"
              />
              <CustomInput
                label="Gas & Fuel (₹)"
                value={gasFuelCost}
                onChangeText={setGasFuelCost}
                keyboardType="numeric"
                placeholder="10000"
              />
              <CustomInput
                label="Mess Staff Salaries (₹)"
                value={staffCost}
                onChangeText={setStaffCost}
                keyboardType="numeric"
                placeholder="35000"
              />
              <CustomInput
                label="Notes"
                value={expenseNotes}
                onChangeText={setExpenseNotes}
                placeholder="Optional remarks"
              />
              <CustomButton
                title="Save Expense"
                onPress={handleAddExpense}
                loading={isSubmitting}
                style={{ marginTop: 6 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* SUBMIT FEEDBACK MODAL */}
      <Modal
        visible={isFeedbackOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsFeedbackOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Mess Feedback</Text>
              <TouchableOpacity onPress={() => setIsFeedbackOpen(false)}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Meal Type</Text>
            <View style={styles.chipsWrap}>
              {MEAL_TYPES.map((mt) => {
                const active = mealType === mt;
                return (
                  <TouchableOpacity
                    key={mt}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setMealType(mt)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {mt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Your Rating</Text>
            <View style={styles.ratingPicker}>
              {[1, 2, 3, 4, 5].map((s) => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Ionicons
                    name={s <= rating ? 'star' : 'star-outline'}
                    size={32}
                    color={colors.warning}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <CustomInput
              label="Comments / Suggestions"
              placeholder="Share your thoughts on taste, hygiene, or portions..."
              value={comment}
              onChangeText={setComment}
              multiline
            />

            <CustomButton
              title="Submit Feedback"
              onPress={handleSubmitFeedback}
              loading={isSubmitting}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const MealBlock = ({ label, items, isLast }) => (
  <View
    style={[
      styles.mealBlock,
      isLast && { borderBottomWidth: 0, paddingBottom: 0 },
    ]}
  >
    <Text style={styles.mealBlockLabel}>{label}</Text>
    <Text style={styles.mealBlockItems}>{items}</Text>
  </View>
);

const ExpenseLine = ({ label, value }) => (
  <View style={styles.expLine}>
    <Text style={styles.expLineLabel}>{label}</Text>
    <Text style={styles.expLineVal}>₹{Number(value || 0).toLocaleString()}</Text>
  </View>
);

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
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  segmentBtnActive: {
    backgroundColor: colors.primaryLight,
  },
  segmentText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  todayBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  todayBannerText: {
    flex: 1,
    fontSize: typography.fontSizes.xs,
    color: colors.primary,
    fontWeight: typography.fontWeights.semibold,
  },
  dayPill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayPillText: {
    fontSize: typography.fontSizes.xs + 1,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textSecondary,
  },
  dayPillTextActive: {
    color: '#FFFFFF',
  },
  menuCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  menuDayTitle: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  mealBlock: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  mealBlockLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  mealBlockItems: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  seedCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  seedTitle: {
    fontSize: typography.fontSizes.md,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
    marginBottom: 4,
  },
  seedSub: {
    fontSize: typography.fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  expTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expMonth: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
  },
  expTotal: {
    fontSize: typography.fontSizes.lg,
    fontWeight: typography.fontWeights.bold,
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 10,
  },
  expLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  expLineLabel: {
    fontSize: typography.fontSizes.sm,
    color: colors.textSecondary,
  },
  expLineVal: {
    fontSize: typography.fontSizes.sm,
    fontWeight: typography.fontWeights.semibold,
    color: colors.textPrimary,
  },
  expNotes: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  ratingHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  ratingLabel: {
    fontSize: typography.fontSizes.xs,
    color: '#B45309',
    fontWeight: typography.fontWeights.semibold,
  },
  ratingValue: {
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
    color: colors.textPrimary,
    marginTop: 2,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  fbTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fbComment: {
    fontSize: typography.fontSizes.sm,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  fbAuthor: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 8,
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
  ratingPicker: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  dishStatsHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.successText || '#047857',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  dishStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  dishStatName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  dishStatScore: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  dishTag: {
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  dishTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
});

export default MessManagementScreen;
