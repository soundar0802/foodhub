import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon, { IoniconName } from '../../components/Icon';
import AddAddressModal from '../../components/AddAddressModal';
import HorizontalDragScrollView from '../../components/HorizontalDragScrollView';
import ScheduleOrderModal from '../../components/ScheduleOrderModal';
import PaymentMethodModal, { PAYMENT_METHODS, PaymentMethod } from '../../components/PaymentMethodModal';
import RestaurantHeader from '../../components/RestaurantHeader';
import RestaurantFooter from '../../components/RestaurantFooter';
import BackToTopButton from '../../components/BackToTopButton';
import { COLORS } from '../../constants/colors';
import {
  COUPON_CODES,
  CouponCode,
  computeCartTotals,
  getPriceMultiplier,
  money,
} from '../../constants/cart';
import { RESTAURANT } from '../../constants/sampleData';
import { useCart } from '../../context/CartContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useRestaurantOpenStatus } from '../../hooks/useRestaurantOpenStatus';
import { fetchMenuData } from '../../services/menuData';
import { FoodItem } from '../../types';
import { generateId } from '../../utils/id';

export interface CheckoutScreenProps {
  onBack: () => void;
}

const couponBannerImage = {
  uri: 'https://public.touch2success.com/static/d58dfa36edf2c5d7c7a94d434859fbaf/img/1784717426phpu5chpt.jpg',
};

const BACK_TO_TOP_THRESHOLD = 150;

const panelShadow = {
  shadowColor: COLORS.shadow,
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 1,
  shadowRadius: 20,
  elevation: 2,
};

const cardShadow = {
  shadowColor: COLORS.shadow,
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 1,
  shadowRadius: 8,
  elevation: 1,
};

const SectionHeader: React.FC<{ icon: IoniconName; label: string }> = ({ icon, label }) => (
  <View className="mb-2 flex-row items-center gap-2">
    <Icon name={icon} color={COLORS.textSecondary} size={16} />
    <Text className="text-xs font-extrabold uppercase tracking-[0.5px] text-text-secondary">{label}</Text>
  </View>
);

const AccentCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View className="mb-5 overflow-hidden rounded-md border border-border bg-card" style={cardShadow}>
    <View className="border-l-[3px] border-primary p-3.5">{children}</View>
  </View>
);

const ChangeLink: React.FC<{ onPress: () => void }> = ({ onPress }) => (
  <TouchableOpacity onPress={onPress} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
    <Text className="text-xs font-bold text-primary">Change</Text>
  </TouchableOpacity>
);

const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ onBack }) => {
  const {
    cart,
    addItem,
    increaseItem,
    decreaseItem,
    removeItem,
    clearCart,
    fulfillment,
    setFulfillment,
    scheduledOrder,
    setScheduledOrder,
  } = useCart();
  const { isOpen, today: todayHours } = useRestaurantOpenStatus(RESTAURANT.hours);
  const { isTablet } = useResponsive();

  const [address, setAddress] = useState('');
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('googlepay');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [showInstructions, setShowInstructions] = useState(false);
  const [instructions, setInstructions] = useState('');

  const [catalog, setCatalog] = useState<FoodItem[]>([]);

  const [placedOrder, setPlacedOrder] = useState<{ total: string; reference: string } | null>(null);

  const scrollRef = useRef<ScrollView>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setShowBackToTop(event.nativeEvent.contentOffset.y > BACK_TO_TOP_THRESHOLD);
  };

  const handleScrollToTop = () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  useEffect(() => {
    let isMounted = true;
    fetchMenuData().then((data) => {
      if (!isMounted) return;
      setCatalog(data.sections.flatMap((section) => section.items));
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Suggestions favor dishes from the same categories as what's already in the
  // cart, so they change as items are added or removed.
  const suggestions = useMemo(() => {
    if (catalog.length === 0) return [];
    const catalogByName = new Map(catalog.map((item) => [item.name, item]));
    const cartNames = new Set(cart.map((item) => item.name));
    const cartCategoryIds = new Set(
      cart.map((item) => catalogByName.get(item.name)?.categoryId).filter((id): id is string => Boolean(id)),
    );

    const available = catalog.filter((item) => !cartNames.has(item.name));
    const related = available.filter((item) => cartCategoryIds.has(item.categoryId));
    const others = available.filter((item) => !cartCategoryIds.has(item.categoryId));

    return [...related, ...others].slice(0, 8);
  }, [catalog, cart]);

  const deliveryFee = fulfillment === 'pickup' ? 0 : undefined;
  const totals = computeCartTotals(cart, {
    deliveryFee,
    discountRate: appliedCoupon?.discountRate ?? 0,
  });

  const selectedPaymentMethod = PAYMENT_METHODS.find((m) => m.key === paymentMethod);

  const needsAddress = fulfillment === 'delivery' && address.trim().length === 0;
  const needsSchedule = !isOpen && !scheduledOrder;
  const canPlaceOrder = cart.length > 0 && !needsAddress && !needsSchedule;

  const handleSaveAddress = (savedAddress: string) => {
    setAddress(savedAddress);
    setIsAddressModalOpen(false);
  };

  const handleDeleteAddress = () => {
    setAddress('');
  };

  const handleConfirmSchedule = (date: string, time: string) => {
    setScheduledOrder({ date, time });
    setIsScheduleModalOpen(false);
  };

  const handleApplyCoupon = () => {
    const match = COUPON_CODES.find((c) => c.code.toLowerCase() === couponInput.trim().toLowerCase());
    if (!match) {
      setCouponError('That code isn’t valid');
      return;
    }
    setAppliedCoupon(match);
    setCouponError(null);
    setShowCouponInput(false);
    setCouponInput('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleQuickAddSuggestion = (item: FoodItem) => {
    addItem({
      uid: generateId('c'),
      name: item.name,
      image: item.image,
      size: 'medium',
      unitPrice: item.price * getPriceMultiplier(fulfillment),
      qty: 1,
      toppings: [],
      instructions: '',
    });
  };

  const handleAllergyNotice = () => {
    Alert.alert(
      'Allergies & intolerances',
      'Please add any allergy or intolerance details in Cooking Instructions and we’ll pass them on to the kitchen.',
    );
  };

  const handlePlaceOrder = () => {
    setPlacedOrder({ total: money(totals.grandTotal), reference: generateId('').slice(0, 8).toUpperCase() });
    clearCart();
  };

  useEffect(() => {
    if (!placedOrder && cart.length === 0) {
      onBack();
    }
  }, [cart.length, placedOrder, onBack]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <RestaurantHeader onNavigateHome={onBack} />
      <View className="flex-row items-center gap-3 border-b border-divider px-5 py-4">
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Icon name="arrow-back" color={COLORS.textPrimary} size={22} />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-text-primary">Checkout</Text>
      </View>

      {placedOrder ? (
        <View className="flex-1 items-center justify-center px-6">
          <Icon name="checkmark-circle" color={COLORS.success} size={48} style={{ marginBottom: 14 }} />
          <Text className="text-center text-lg font-bold text-text-primary">Order placed!</Text>
          <Text className="mt-1.5 text-center text-sm text-text-secondary">
            Thanks for your order. Your total was {placedOrder.total}.
          </Text>
          <Text className="mt-1 text-center text-xs text-text-muted">Order #{placedOrder.reference}</Text>
          <TouchableOpacity
            className="mt-6 items-center rounded-pill bg-primary px-8 py-3"
            activeOpacity={0.85}
            onPress={onBack}
          >
            <Text className="text-base font-bold text-text-on-primary">Back to Menu</Text>
          </TouchableOpacity>
        </View>
      ) : cart.length === 0 ? null : (
        <>
          <ScrollView
            ref={scrollRef}
            contentContainerClassName={isTablet ? 'p-5' : 'p-2.5'}
            style={{ flex: 1 }}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            <View className="w-full max-w-[1320px] self-center">
              {!isOpen ? (
                <View
                  className="mb-5 flex-row items-center gap-2 rounded-md px-3.5 py-2.5"
                  style={{ backgroundColor: '#FBF0D9' }}
                >
                  <Icon name="time-outline" color={COLORS.starGold} size={16} />
                  <Text className="flex-1 text-xs font-bold text-text-primary">
                    Accepting scheduled orders only. Online ordering resumes at {todayHours.open}.
                  </Text>
                </View>
              ) : null}

              <View className={isTablet ? 'flex-row items-start gap-6' : 'gap-4'}>
              <View
                className={`rounded-lg border border-border bg-card ${isTablet ? 'w-[840px] p-6' : 'w-full p-3.5'}`}
                style={panelShadow}
              >
              <View className="mb-5 flex-row gap-3">
                {(
                  [
                    { key: 'delivery', label: 'Delivery', icon: 'car-outline' },
                    { key: 'pickup', label: 'Pickup', icon: 'bag-handle-outline' },
                  ] as { key: 'delivery' | 'pickup'; label: string; icon: IoniconName }[]
                ).map((option) => {
                  const selected = fulfillment === option.key;
                  return (
                    <TouchableOpacity
                      key={option.key}
                      className={`w-32 flex-row items-center justify-center gap-2 rounded-pill border-[1.5px] py-2.5 ${
                        selected ? 'border-primary bg-primary' : 'border-border bg-card'
                      }`}
                      activeOpacity={0.85}
                      onPress={() => setFulfillment(option.key)}
                    >
                      <Icon name={option.icon} color={selected ? COLORS.white : COLORS.textSecondary} size={15} />
                      <Text
                        className={`text-sm font-semibold ${selected ? 'text-text-on-primary' : 'text-text-primary'}`}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {fulfillment === 'delivery' ? (
                <>
                  <SectionHeader icon="location-outline" label="Delivery Address" />
                  <AccentCard>
                    {address ? (
                      <View className={isTablet ? 'flex-row items-center justify-between' : 'gap-2'}>
                        <Text className="min-w-0 flex-1 text-sm font-semibold text-text-primary">{address}</Text>
                        <View className={`flex-row items-center gap-3 ${isTablet ? '' : 'self-end'}`}>
                          <ChangeLink onPress={() => setIsAddressModalOpen(true)} />
                          <TouchableOpacity
                            onPress={handleDeleteAddress}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Icon name="trash-outline" color={COLORS.danger} size={16} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <View className={isTablet ? 'flex-row items-center justify-between' : 'gap-2'}>
                        <View className="min-w-0 flex-1 flex-row items-center gap-2">
                          <Icon name="alert-circle-outline" color={COLORS.danger} size={16} />
                          <Text className="flex-1 text-xs font-semibold text-danger">
                            Delivery address needed to fulfil the order
                          </Text>
                        </View>
                        <TouchableOpacity
                          className={isTablet ? '' : 'self-end'}
                          onPress={() => setIsAddressModalOpen(true)}
                        >
                          <Text className="text-xs font-bold text-primary">Add Address</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </AccentCard>
                </>
              ) : null}

              <SectionHeader icon="calendar-outline" label="Schedule" />
              <AccentCard>
                <View className="flex-row items-center justify-between gap-2">
                  <View className="min-w-0 shrink flex-row flex-wrap items-center gap-2">
                    {scheduledOrder ? (
                      <View className="shrink-0 rounded-[4px] bg-primary px-1.5 py-0.5">
                        <Text className="text-[9px] font-extrabold tracking-[0.3px] text-white">PRE-ORDER</Text>
                      </View>
                    ) : null}
                    <Text className="shrink text-sm font-semibold text-text-primary">
                      {scheduledOrder ? `${scheduledOrder.date}, ${scheduledOrder.time}` : 'Standard • ASAP'}
                    </Text>
                  </View>
                  <View className="shrink-0">
                    <ChangeLink onPress={() => setIsScheduleModalOpen(true)} />
                  </View>
                </View>
              </AccentCard>

              <SectionHeader icon="card-outline" label="Payment Options" />
              <AccentCard>
                <TouchableOpacity
                  className="flex-row items-center justify-between"
                  activeOpacity={0.7}
                  onPress={() => setIsPaymentModalOpen(true)}
                >
                  <View className="flex-row items-center gap-2">
                    <Icon
                      name={selectedPaymentMethod?.icon ?? 'card-outline'}
                      color={selectedPaymentMethod?.iconColor ?? COLORS.textPrimary}
                      size={16}
                    />
                    <Text className="text-sm font-semibold text-text-primary">{selectedPaymentMethod?.label}</Text>
                  </View>
                  <ChangeLink onPress={() => setIsPaymentModalOpen(true)} />
                </TouchableOpacity>
              </AccentCard>

              {suggestions.length > 0 ? (
                <View>
                  <SectionHeader icon="sparkles-outline" label="You May Also Like" />
                  <HorizontalDragScrollView showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
                    {suggestions.map((item) => (
                      <View
                        key={item.id}
                        className="w-36 rounded-md border border-border bg-card p-2.5"
                        style={cardShadow}
                      >
                        <View className="h-24 w-full overflow-hidden rounded-sm bg-background-alt">
                          <Image source={item.image} className="h-full w-full" resizeMode="cover" />
                        </View>
                        <Text className="mt-2 text-xs font-semibold text-text-primary" numberOfLines={1}>
                          {item.name}
                        </Text>
                        <View className="mt-1 flex-row items-center justify-between">
                          <Text className="text-xs font-bold text-text-primary">{money(item.price)}</Text>
                          <TouchableOpacity
                            className="h-6 w-6 items-center justify-center rounded-full bg-primary"
                            onPress={() => handleQuickAddSuggestion(item)}
                          >
                            <Icon name="add" color={COLORS.white} size={14} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </HorizontalDragScrollView>
                </View>
              ) : null}
              </View>

              <View
                className={`rounded-lg border border-border bg-card ${isTablet ? 'w-[450px] p-6' : 'w-full p-3.5'}`}
                style={panelShadow}
              >
              <SectionHeader icon="bag-handle-outline" label="Your Basket" />
              <Image
                source={couponBannerImage}
                className="mb-5 w-full rounded-md"
                style={{ aspectRatio: 750 / 450 }}
                resizeMode="contain"
              />

              <View className="mb-5">
                {appliedCoupon ? (
                  <View className="flex-row items-center justify-between rounded-md bg-success-bg px-3.5 py-2.5">
                    <View className="flex-1 flex-row items-center gap-2 pr-3">
                      <Icon name="pricetag-outline" color={COLORS.success} size={16} />
                      <Text className="flex-1 text-xs font-bold text-success">
                        {appliedCoupon.code} applied • {appliedCoupon.label}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={handleRemoveCoupon} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <Icon name="close-circle" color={COLORS.success} size={18} />
                    </TouchableOpacity>
                  </View>
                ) : showCouponInput ? (
                  <View className="flex-row gap-2">
                    <TextInput
                      className="flex-1 rounded-sm border border-border bg-background-alt px-3 py-2.5 text-sm text-text-primary"
                      placeholder="Enter coupon code"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="characters"
                      value={couponInput}
                      onChangeText={(text) => {
                        setCouponInput(text);
                        setCouponError(null);
                      }}
                      autoFocus
                    />
                    <TouchableOpacity
                      className="items-center justify-center rounded-sm bg-primary px-4"
                      activeOpacity={0.85}
                      onPress={handleApplyCoupon}
                    >
                      <Text className="text-xs font-bold text-text-on-primary">Apply</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    className="flex-row items-center gap-2"
                    activeOpacity={0.7}
                    onPress={() => setShowCouponInput(true)}
                  >
                    <Icon name="add-circle-outline" color={COLORS.primary} size={18} />
                    <Text className="text-sm font-semibold text-primary">Coupon</Text>
                  </TouchableOpacity>
                )}
                {couponError ? <Text className="mt-1.5 text-xs text-danger">{couponError}</Text> : null}
              </View>

              <SectionHeader icon="receipt-outline" label="Order Summary" />
              <ScrollView
                className="no-scrollbar mb-5 rounded-md border border-border"
                style={{ maxHeight: 420 }}
                showsVerticalScrollIndicator={false}
              >
                {cart.map((item, index) => (
                  <View
                    key={item.uid}
                    className={`flex-row items-center gap-3 p-3 ${index > 0 ? 'border-t border-divider' : ''}`}
                  >
                    <Image source={item.image} className="h-14 w-14 rounded-sm bg-background-alt" />
                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-text-primary" numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text className="mt-0.5 text-xs text-text-secondary" numberOfLines={1}>
                        {item.size.charAt(0).toUpperCase() + item.size.slice(1)}
                        {item.toppings.length > 0 ? ` • ${item.toppings.join(', ')}` : ''}
                      </Text>
                      <View className="mt-1.5 flex-row items-center gap-2">
                        <TouchableOpacity
                          className={`h-6 w-6 items-center justify-center rounded-full border border-border ${
                            item.qty <= 1 ? 'opacity-40' : ''
                          }`}
                          disabled={item.qty <= 1}
                          onPress={() => decreaseItem(item.uid)}
                        >
                          <Icon name="remove" color={COLORS.textPrimary} size={14} />
                        </TouchableOpacity>
                        <Text className="min-w-[14px] text-center text-sm font-semibold text-text-primary">
                          {item.qty}
                        </Text>
                        <TouchableOpacity
                          className="h-6 w-6 items-center justify-center rounded-full border border-border"
                          onPress={() => increaseItem(item.uid)}
                        >
                          <Icon name="add" color={COLORS.textPrimary} size={14} />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View className="items-end">
                      <Text className="text-sm font-bold text-text-primary">{money(item.unitPrice * item.qty)}</Text>
                      <TouchableOpacity className="mt-2" onPress={() => removeItem(item.uid)}>
                        <Icon name="trash-outline" color={COLORS.textMuted} size={15} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </ScrollView>

              <View className="mb-5">
                {showInstructions ? (
                  <TextInput
                    className="rounded-sm border border-border bg-background-alt px-3 py-2.5 text-sm text-text-primary"
                    placeholder="e.g. no onions, extra spicy..."
                    placeholderTextColor={COLORS.textMuted}
                    value={instructions}
                    onChangeText={setInstructions}
                    multiline
                    autoFocus
                  />
                ) : (
                  <TouchableOpacity
                    className="flex-row items-center gap-2"
                    activeOpacity={0.7}
                    onPress={() => setShowInstructions(true)}
                  >
                    <Icon name="add-circle-outline" color={COLORS.primary} size={18} />
                    <Text className="text-sm font-semibold text-primary">Add Cooking Instructions</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  className="mt-2.5 flex-row items-start gap-2"
                  activeOpacity={0.7}
                  onPress={handleAllergyNotice}
                >
                  <Icon name="warning-outline" color={COLORS.starGold} size={15} style={{ marginTop: 1 }} />
                  <Text className="flex-1 text-xs text-text-secondary">
                    If you’re allergic or intolerant to any items, <Text className="text-primary">tap here</Text>
                  </Text>
                </TouchableOpacity>
              </View>

              <SectionHeader icon="pricetag-outline" label="Bill Details" />
              <View className="rounded-md bg-background-alt p-3.5">
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Sub Total</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(totals.subtotal)}</Text>
                </View>
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Delivery Charge</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(totals.delivery)}</Text>
                </View>
                <View className="mb-1 flex-row justify-between">
                  <Text className="text-sm text-text-secondary">Service Charge</Text>
                  <Text className="text-sm font-medium text-text-primary">{money(totals.tax)}</Text>
                </View>
                {totals.discount > 0 ? (
                  <View className="mb-1 flex-row justify-between">
                    <Text className="text-sm text-success">Coupon Discount</Text>
                    <Text className="text-sm font-medium text-success">-{money(totals.discount)}</Text>
                  </View>
                ) : null}
                <View className="mt-2 flex-row justify-between border-t border-border pt-2">
                  <Text className="text-base font-bold text-text-primary">Total</Text>
                  <Text className="text-base font-bold text-text-primary">{money(totals.grandTotal)}</Text>
                </View>
              </View>

              <TouchableOpacity
                className={`mt-5 flex-row items-center justify-center gap-2 rounded-lg py-4 ${
                  canPlaceOrder ? 'bg-primary' : 'bg-text-muted'
                }`}
                style={canPlaceOrder ? cardShadow : undefined}
                activeOpacity={canPlaceOrder ? 0.85 : 1}
                disabled={!canPlaceOrder}
                onPress={handlePlaceOrder}
              >
                <Icon name="bag-check-outline" color={COLORS.textOnPrimary} size={18} />
                <Text className="text-base font-bold text-text-on-primary">
                  Place Order • {money(totals.grandTotal)}
                </Text>
              </TouchableOpacity>
              </View>
              </View>
            </View>

            <View className="mt-10">
              <RestaurantFooter address={RESTAURANT.address} />
            </View>
          </ScrollView>

          <BackToTopButton visible={showBackToTop} onPress={handleScrollToTop} />
        </>
      )}

      <AddAddressModal
        visible={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSave={handleSaveAddress}
      />

      <ScheduleOrderModal
        visible={isScheduleModalOpen}
        hours={RESTAURANT.hours}
        onClose={() => setIsScheduleModalOpen(false)}
        onConfirm={handleConfirmSchedule}
      />

      <PaymentMethodModal
        visible={isPaymentModalOpen}
        selected={paymentMethod}
        onSelect={setPaymentMethod}
        onClose={() => setIsPaymentModalOpen(false)}
      />
    </SafeAreaView>
  );
};

export default CheckoutScreen;
