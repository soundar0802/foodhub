import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable, ScrollView, Animated } from 'react-native';
import { cssInterop } from 'nativewind';
import { Calendar, DateData } from 'react-native-calendars';
import Icon from '../Icon';
import { COLORS } from '../../constants/colors';
import { useResponsive } from '../../hooks/useResponsive';
import {
  WeeklyHours,
  addDays,
  addMonths,
  buildTimeSlots,
  getHoursForDate,
  getUkNow,
  toISODate,
} from '../../utils/time';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: 'style' });

export interface ScheduleOrderModalProps {
  visible: boolean;
  hours: WeeklyHours;
  onClose: () => void;
  onConfirm: (dateLabel: string, time: string) => void;
}

type DayMode = 'today' | 'tomorrow' | 'custom';

function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

const MAX_MONTHS_AHEAD = 6;

const calendarTheme = {
  backgroundColor: COLORS.card,
  calendarBackground: COLORS.card,
  textSectionTitleColor: COLORS.textSecondary,
  selectedDayBackgroundColor: COLORS.primary,
  selectedDayTextColor: COLORS.white,
  todayTextColor: COLORS.primary,
  dayTextColor: COLORS.textPrimary,
  textDisabledColor: COLORS.textMuted,
  monthTextColor: COLORS.textPrimary,
  arrowColor: COLORS.primary,
  textDayFontWeight: '500' as const,
  textMonthFontWeight: '800' as const,
  textDayHeaderFontWeight: '600' as const,
  textDayFontSize: 14,
  textMonthFontSize: 15,
  textDayHeaderFontSize: 12,
};

const ScheduleOrderModal: React.FC<ScheduleOrderModalProps> = ({ visible, hours, onClose, onConfirm }) => {
  const { height: screenHeight } = useResponsive();
  const [today, setToday] = useState(() => getUkNow());
  const [dayMode, setDayMode] = useState<DayMode>('today');
  const [customDate, setCustomDate] = useState<Date | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => getUkNow());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      const now = getUkNow();
      setToday(now);
      setVisibleMonth(now);
      setDayMode('today');
      setCustomDate(null);
      setIsDatePickerOpen(false);
      setSelectedTime(null);
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, friction: 9, tension: 90 }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, scaleAnim, opacityAnim]);

  const tomorrow = useMemo(() => addDays(today, 1), [today]);

  const effectiveDate = dayMode === 'today' ? today : dayMode === 'tomorrow' ? tomorrow : customDate;
  const dayHours = useMemo(
    () => (effectiveDate ? getHoursForDate(hours, effectiveDate) : null),
    [hours, effectiveDate],
  );
  const slots = useMemo(() => (dayHours ? buildTimeSlots(dayHours) : []), [dayHours]);

  useEffect(() => {
    setSelectedTime(null);
  }, [dayMode, customDate]);

  const minDate = useMemo(() => toISODate(today), [today]);
  const maxMonthDate = useMemo(() => addMonths(today, MAX_MONTHS_AHEAD), [today]);
  const maxDate = useMemo(() => toISODate(maxMonthDate), [maxMonthDate]);
  const reachedMaxMonth = isSameMonth(visibleMonth, maxMonthDate);
  const markedDates = useMemo(
    () =>
      customDate
        ? { [toISODate(customDate)]: { selected: true, selectedColor: COLORS.primary } }
        : {},
    [customDate],
  );

  const selectDay = (mode: 'today' | 'tomorrow') => {
    setDayMode(mode);
    setIsDatePickerOpen(false);
  };

  const toggleDatePicker = () => {
    setIsDatePickerOpen((prev) => !prev);
  };

  const activeTab = isDatePickerOpen ? 'custom' : dayMode;

  const handlePressArrowRight = (addMonth: () => void) => {
    if (!reachedMaxMonth) addMonth();
  };

  const handleVisibleMonthChange = (month: DateData) => {
    setVisibleMonth(new Date(month.year, month.month - 1, 1));
  };

  const selectCustomDate = (day: DateData) => {
    setCustomDate(new Date(day.year, day.month - 1, day.day));
    setDayMode('custom');
    setIsDatePickerOpen(false);
  };

  const dayLabel =
    dayMode === 'today' ? 'Today' : dayMode === 'tomorrow' ? 'Tomorrow' : customDate ? formatDayLabel(customDate) : null;

  const handleConfirm = () => {
    if (!selectedTime || !dayLabel) return;
    onConfirm(dayLabel, selectedTime);
    onClose();
  };

  const canConfirm = !!selectedTime && !!dayLabel;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable
        className="flex-1 items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.55)' }}
        onPress={onClose}
      >
        <AnimatedPressable
          className="w-full max-w-[420px] overflow-hidden rounded-xl bg-card"
          style={{ maxHeight: screenHeight * 0.85, opacity: opacityAnim, transform: [{ scale: scaleAnim }] }}
          onPress={(e) => e.stopPropagation()}
        >
          <View className="flex-row items-center justify-between p-5 pb-0">
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-light">
                <Icon name="calendar-outline" color={COLORS.white} size={17} />
              </View>
              <Text className="text-lg font-bold text-text-primary">Schedule Order</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Icon name="close" color={COLORS.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerClassName="p-5" showsVerticalScrollIndicator={false}>
          <Text className="text-sm text-text-secondary">
            Place your order now and we'll have it ready at the time you choose.
          </Text>

          <Text className="mb-2 mt-4 text-sm font-semibold text-text-primary">Day</Text>
          <View className="gap-2">
            <View className="flex-row gap-2">
              <TouchableOpacity
                className={`flex-1 items-center rounded-md border-[1.5px] py-2 ${
                  activeTab === 'today' ? 'border-primary bg-primary' : 'border-border'
                }`}
                activeOpacity={0.85}
                onPress={() => selectDay('today')}
              >
                <Text className={`text-sm font-semibold ${activeTab === 'today' ? 'text-white' : 'text-text-primary'}`}>
                  Today
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className={`flex-1 items-center rounded-md border-[1.5px] py-2 ${
                  activeTab === 'tomorrow' ? 'border-primary bg-primary' : 'border-border'
                }`}
                activeOpacity={0.85}
                onPress={() => selectDay('tomorrow')}
              >
                <Text
                  className={`text-sm font-semibold ${activeTab === 'tomorrow' ? 'text-white' : 'text-text-primary'}`}
                >
                  Tomorrow
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              className={`w-full flex-row items-center justify-center gap-1.5 rounded-md border-[1.5px] py-2 ${
                activeTab === 'custom' ? 'border-primary bg-primary' : 'border-border'
              }`}
              activeOpacity={0.85}
              onPress={toggleDatePicker}
            >
              <Icon
                name="calendar-outline"
                color={activeTab === 'custom' ? COLORS.white : COLORS.textSecondary}
                size={13}
              />
              <Text
                className={`text-sm font-semibold ${activeTab === 'custom' ? 'text-white' : 'text-text-primary'}`}
                numberOfLines={1}
              >
                {dayMode === 'custom' && customDate ? formatDayLabel(customDate) : 'Pick a date'}
              </Text>
            </TouchableOpacity>
          </View>

          {isDatePickerOpen && (
            <View className="mt-3 overflow-hidden rounded-md border border-border">
              <Calendar
                minDate={minDate}
                maxDate={maxDate}
                markedDates={markedDates}
                onDayPress={selectCustomDate}
                onMonthChange={handleVisibleMonthChange}
                onPressArrowRight={handlePressArrowRight}
                disableArrowRight={reachedMaxMonth}
                theme={calendarTheme}
                enableSwipeMonths
                renderArrow={(direction) => (
                  <Icon
                    name={direction === 'left' ? 'chevron-back' : 'chevron-forward'}
                    color={direction === 'right' && reachedMaxMonth ? COLORS.textMuted : COLORS.primary}
                    size={18}
                  />
                )}
              />
            </View>
          )}

          <View className="mb-2 mt-4 flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-text-primary">Time</Text>
            {dayHours && (
              <Text className="text-xs text-text-secondary">
                Open {dayHours.open} – {dayHours.close}
              </Text>
            )}
          </View>
          <View className="flex-row flex-wrap gap-2 pb-1">
            {slots.map((slot) => {
              const selected = selectedTime === slot;
              return (
                <TouchableOpacity
                  key={slot}
                  className={`rounded-pill border-[1.5px] px-3.5 py-2 ${
                    selected ? 'border-primary bg-primary' : 'border-border'
                  }`}
                  activeOpacity={0.85}
                  onPress={() => setSelectedTime(slot)}
                >
                  <Text className={`text-xs font-semibold ${selected ? 'text-white' : 'text-text-primary'}`}>
                    {slot}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          </ScrollView>

          <View className="border-t border-divider p-5 pt-3">
            <TouchableOpacity
              className={`items-center rounded-pill py-3 ${canConfirm ? 'bg-primary' : 'bg-text-muted'}`}
              activeOpacity={canConfirm ? 0.85 : 1}
              disabled={!canConfirm}
              onPress={handleConfirm}
            >
              <Text className="text-base font-bold text-white">
                {canConfirm ? `Confirm for ${dayLabel}, ${selectedTime}` : 'Select a day and time'}
              </Text>
            </TouchableOpacity>
          </View>
        </AnimatedPressable>
      </Pressable>
    </Modal>
  );
};

export default ScheduleOrderModal;
