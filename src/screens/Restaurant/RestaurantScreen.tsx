import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Animated,
  StatusBar,
  ActivityIndicator,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cssInterop } from 'nativewind';
import RestaurantCard from '../../components/RestaurantCard';
import CategoryTabs from '../../components/CategoryTabs';
import MenuSection from '../../components/MenuSection';
import FoodDetailsModal from '../../components/FoodDetailsModal';
import FloatingCartButton from '../../components/FloatingCartButton';
import BackToTopButton from '../../components/BackToTopButton';
import RestaurantFooter from '../../components/RestaurantFooter';
import RestaurantHeader from '../../components/RestaurantHeader';
import Icon from '../../components/Icon';
import CartSheet from '../../components/CartSheet';
import ScheduleOrderModal from '../../components/ScheduleOrderModal';
import OpenStatusBanner from '../../components/OpenStatusBanner';
import OfferBanner from '../../components/OfferBanner';
import OffersModal, { OfferItem } from '../../components/OffersModal';
import RestaurantInfoModal from '../../components/RestaurantInfoModal';
import SignInModal from '../../components/SignInModal';
import { RESTAURANT } from '../../constants/sampleData';
import { fetchMenuData } from '../../services/menuData';
import { Category, MenuSectionData, FoodItem, CartItem } from '../../types';
import { COLORS } from '../../constants/colors';
import { useRestaurantOpenStatus } from '../../hooks/useRestaurantOpenStatus';
import { useCart } from '../../context/CartContext';
import { COUPON_CODES, getPriceMultiplier } from '../../constants/cart';
import { generateId } from '../../utils/id';

cssInterop(Animated.Image, { className: 'style' });

const BANNER_HEIGHT = 360;
const BACK_TO_TOP_THRESHOLD = 150;
const SECTION_SCROLL_PADDING = 8;

const DEFAULT_CATEGORY: Category = { id: 'all', name: 'All Items' };

const OFFERS: OfferItem[] = COUPON_CODES.map((coupon) => ({
  code: coupon.code,
  title: coupon.label,
  subtitle: `Use code ${coupon.code}`,
  details: [
    'Valid on Delivery & Pickup',
    'Applies to your entire order',
    'Available daily',
    'Enter the code at checkout',
  ],
}));

export interface RestaurantScreenProps {
  onNavigateToCheckout: () => void;
}

const RestaurantScreen: React.FC<RestaurantScreenProps> = ({ onNavigateToCheckout }) => {
  const [categories, setCategories] = useState<Category[]>([DEFAULT_CATEGORY]);
  const [menuSections, setMenuSections] = useState<MenuSectionData[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(DEFAULT_CATEGORY.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const {
    cart,
    addItem,
    increaseItem,
    decreaseItem,
    removeItem,
    fulfillment,
    setFulfillment,
    scheduledOrder,
    setScheduledOrder,
  } = useCart();
  const [modalItem, setModalItem] = useState<FoodItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [pendingScheduleItem, setPendingScheduleItem] = useState<CartItem | null>(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isSignInModalOpen, setIsSignInModalOpen] = useState(false);
  const [isOffersModalOpen, setIsOffersModalOpen] = useState(false);
  const priceMultiplier = getPriceMultiplier(fulfillment);
  const { isOpen, today: todayHours } = useRestaurantOpenStatus(RESTAURANT.hours);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setLoadError(null);

    fetchMenuData()
      .then((data) => {
        if (!isMounted) return;
        setCategories(data.categories);
        setMenuSections(data.sections);
        setSelectedCategoryId(data.categories[0]?.id ?? DEFAULT_CATEGORY.id);
      })
      .catch((error: Error) => {
        if (isMounted) setLoadError(error.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const query = searchQuery.trim().toLowerCase();
  const visibleSections = query
    ? menuSections.map((section) => ({
        ...section,
        items: section.items.filter(
          (item) =>
            item.name.toLowerCase().includes(query) || item.description.toLowerCase().includes(query),
        ),
      })).filter((section) => section.items.length > 0)
    : menuSections;

  const [stickyHeaderHeight, setStickyHeaderHeight] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const scrollRef = useRef<ScrollView>(null);
  const bannerFade = useRef(new Animated.Value(0)).current;
  const sectionOffsets = useRef<Record<string, number>>({});
  const sectionRefs = useRef<Record<string, View | null>>({});
  const isProgrammaticScroll = useRef(false);
  const programmaticScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroSectionHeightRef = useRef(0);

  useEffect(() => {
    return () => {
      if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    };
  }, []);

  const wasSearchingRef = useRef(false);
  useEffect(() => {
    const isSearching = query.length > 0;
    if (isSearching && !wasSearchingRef.current) {
      isProgrammaticScroll.current = true;
      const scrollToResults = () => {
        scrollRef.current?.scrollTo({ y: heroSectionHeightRef.current, animated: false });
      };
      // On mobile, focusing the search input opens the on-screen keyboard,
      // which can trigger the browser's own "scroll focused input into
      // view" behavior. That can land after our scroll and silently
      // override it, so re-assert a few times while the keyboard settles.
      scrollToResults();
      const retryTimers = [100, 300, 600].map((delay) => setTimeout(scrollToResults, delay));

      if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
      programmaticScrollTimer.current = setTimeout(clearProgrammaticScrollFlag, 900);

      wasSearchingRef.current = isSearching;
      return () => retryTimers.forEach(clearTimeout);
    }
    wasSearchingRef.current = isSearching;
  }, [query]);

  const handleBannerLoad = useCallback(() => {
    Animated.timing(bannerFade, { toValue: 1, duration: 450, useNativeDriver: true }).start();
  }, [bannerFade]);

  const measureSection = (sectionId: string) => {
    const node = sectionRefs.current[sectionId];
    if (node && scrollRef.current) {
      node.measureLayout(
        scrollRef.current as never,
        (_x, y) => {
          sectionOffsets.current[sectionId] = y;
        },
        () => {},
      );
    }
  };

  const handleSectionLayout = (sectionId: string) => () => {
    measureSection(sectionId);
  };

  const clearProgrammaticScrollFlag = () => {
    isProgrammaticScroll.current = false;
    if (programmaticScrollTimer.current) {
      clearTimeout(programmaticScrollTimer.current);
      programmaticScrollTimer.current = null;
    }
  };

  const handleSelectCategory = (category: Category) => {
    setSelectedCategoryId(category.id);
    const offsetY = sectionOffsets.current[category.id];
    if (offsetY !== undefined && scrollRef.current) {
      isProgrammaticScroll.current = true;
      scrollRef.current.scrollTo({ y: offsetY - stickyHeaderHeight - SECTION_SCROLL_PADDING, animated: true });
      // react-native-web never fires onMomentumScrollEnd, so this timer is the
      // only reliable way to release the flag there; native still gets the
      // (usually earlier) onMomentumScrollEnd callback below.
      if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
      programmaticScrollTimer.current = setTimeout(clearProgrammaticScrollFlag, 600);
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (isProgrammaticScroll.current) return;
    const scrollY = event.nativeEvent.contentOffset.y;
    // Point in content coordinates that sits just below the sticky category bar.
    // Matches the padding used in handleSelectCategory so a tapped/scrolled-to
    // section is immediately recognized as the active one, not the one before it.
    const revealPoint = scrollY + stickyHeaderHeight + SECTION_SCROLL_PADDING;

    let closestId = categories[0]?.id ?? DEFAULT_CATEGORY.id;
    let closestOffset = -Infinity;
    Object.entries(sectionOffsets.current).forEach(([id, y]) => {
      if (y <= revealPoint && y > closestOffset) {
        closestOffset = y;
        closestId = id;
      }
    });
    if (closestId !== selectedCategoryId) {
      setSelectedCategoryId(closestId);
    }

    setShowBackToTop(scrollY > BACK_TO_TOP_THRESHOLD);
  };

  const handleScrollToTop = () => {
    isProgrammaticScroll.current = true;
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    setShowBackToTop(false);
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current);
    programmaticScrollTimer.current = setTimeout(clearProgrammaticScrollFlag, 600);
  };

  const handleConfirmSchedule = (date: string, time: string) => {
    setScheduledOrder({ date, time });
    if (pendingScheduleItem) {
      addItem(pendingScheduleItem);
      setPendingScheduleItem(null);
    }
  };

  const handleCloseScheduleModal = () => {
    setIsScheduleModalOpen(false);
    setPendingScheduleItem(null);
  };

  const handleToggleSearch = () => {
    setIsSearchActive((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
  };

  const handleQuickAdd = (item: FoodItem) => {
    addItem({
      uid: generateId('c'),
      name: item.name,
      image: item.image,
      size: 'medium',
      unitPrice: item.price * priceMultiplier,
      qty: 1,
      toppings: [],
      instructions: '',
    });
  };

  const handleAddToCartFromModal = (cartItem: CartItem) => {
    addItem(cartItem);
    setModalItem(null);
  };

  const handleGoToCheckout = () => {
    setIsCartOpen(false);
    onNavigateToCheckout();
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <RestaurantHeader />
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerClassName="pb-9"
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}
        onScroll={handleScroll}
        onMomentumScrollEnd={clearProgrammaticScrollFlag}
        scrollEventThrottle={16}
      >
        {/* --- Hero banner + restaurant card (index 0, scrolls away) --- */}
        <View
          className="bg-background"
          onLayout={(event) => {
            heroSectionHeightRef.current = event.nativeEvent.layout.height;
          }}
        >
          <View
            className="w-full justify-center overflow-hidden bg-background-alt"
            style={{ height: BANNER_HEIGHT }}
          >
            <Animated.Image
              source={RESTAURANT.bannerImage}
              className="absolute h-full w-full"
              style={{ opacity: bannerFade }}
              resizeMode="cover"
              onLoad={handleBannerLoad}
            />
            <View className="absolute inset-0 bg-black" style={{ opacity: 0.35 }} />
          </View>
          <View className="w-full max-w-[1400px] self-center">
            <RestaurantCard
              restaurant={RESTAURANT}
              isOpen={isOpen}
              todayHours={todayHours}
              fulfillment={fulfillment}
              onChangeFulfillment={setFulfillment}
              onPressDetails={() => setIsInfoModalOpen(true)}
              onPressSchedule={() => setIsScheduleModalOpen(true)}
              onPressGroupOrder={() => setIsSignInModalOpen(true)}
              scheduledLabel={scheduledOrder ? `${scheduledOrder.date}, ${scheduledOrder.time}` : null}
            />
          </View>

          <View className="w-full max-w-[1400px] self-center">
            <OpenStatusBanner isOpen={isOpen} openTime={todayHours.open} closeTime={todayHours.close} />
            <OfferBanner
              title="Get 10% off your order"
              offersCount={COUPON_CODES.length}
              onPress={() => setIsOffersModalOpen(true)}
            />
          </View>
        </View>

        {/* --- Sticky category bar (index 1) --- */}
        <View
          className="bg-background pb-1"
          onLayout={(event) => setStickyHeaderHeight(event.nativeEvent.layout.height)}
        >
          <View className="w-full max-w-[1400px] self-center">
            <CategoryTabs
              categories={categories}
              selectedId={selectedCategoryId}
              onSelect={handleSelectCategory}
              searchActive={isSearchActive}
              searchValue={searchQuery}
              onChangeSearchValue={setSearchQuery}
              onToggleSearch={handleToggleSearch}
            />
          </View>
        </View>

        {/* --- Menu sections + bottom info (index 2) --- */}
        <View className="w-full max-w-[1400px] self-center">
          {isLoading ? (
            <View className="items-center justify-center py-9">
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : loadError ? (
            <View className="items-center justify-center py-9">
              <Text className="text-center text-[14px] text-text-secondary">
                Couldn't load the menu: {loadError}
              </Text>
            </View>
          ) : query && visibleSections.length === 0 ? (
            <View className="items-center justify-center gap-2 py-16">
              <Icon name="search-outline" color={COLORS.textMuted} size={32} />
              <Text className="text-center text-base font-bold text-text-primary">No items found</Text>
              <Text className="text-center text-sm text-text-secondary">
                We couldn't find anything matching "{searchQuery.trim()}"
              </Text>
            </View>
          ) : (
            visibleSections.map((section) => (
              <View
                key={section.id}
                ref={(node) => {
                  sectionRefs.current[section.id] = node;
                }}
                onLayout={handleSectionLayout(section.id)}
              >
                <MenuSection
                  section={section}
                  priceMultiplier={priceMultiplier}
                  orderingDisabled={!isOpen && !scheduledOrder}
                  onPressItem={setModalItem}
                  onPressAddItem={handleQuickAdd}
                />
              </View>
            ))
          )}
        </View>

        <RestaurantFooter address={RESTAURANT.address} />
      </ScrollView>

      <FloatingCartButton count={cartCount} total={cartTotal} onPress={() => setIsCartOpen(true)} />
      <BackToTopButton visible={showBackToTop} onPress={handleScrollToTop} />

      <FoodDetailsModal
        item={modalItem}
        visible={modalItem !== null}
        priceMultiplier={priceMultiplier}
        orderingDisabled={!isOpen && !scheduledOrder}
        openingTime={todayHours.open}
        onClose={() => setModalItem(null)}
        onAddToCart={handleAddToCartFromModal}
        onPressSchedule={(cartItem) => {
          setPendingScheduleItem(cartItem);
          setModalItem(null);
          setIsScheduleModalOpen(true);
        }}
      />

      <CartSheet
        visible={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onIncrease={increaseItem}
        onDecrease={decreaseItem}
        onRemove={removeItem}
        onCheckout={handleGoToCheckout}
      />

      <ScheduleOrderModal
        visible={isScheduleModalOpen}
        hours={RESTAURANT.hours}
        onClose={handleCloseScheduleModal}
        onConfirm={handleConfirmSchedule}
      />

      <RestaurantInfoModal
        visible={isInfoModalOpen}
        restaurant={RESTAURANT}
        categories={categories}
        menuSections={menuSections}
        onClose={() => setIsInfoModalOpen(false)}
      />

      <SignInModal visible={isSignInModalOpen} onClose={() => setIsSignInModalOpen(false)} />

      <OffersModal visible={isOffersModalOpen} offers={OFFERS} onClose={() => setIsOffersModalOpen(false)} />
    </SafeAreaView>
  );
};

export default RestaurantScreen;
