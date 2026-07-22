import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import RestaurantScreen from './src/screens/Restaurant';
import CheckoutScreen from './src/screens/Checkout';
import { CartProvider } from './src/context/CartContext';
import { useUrlPath } from './src/hooks/useUrlPath';

export default function App() {
  const { path, navigate } = useUrlPath();

  const [fontsLoaded] = useFonts({
    Ionicons: require('react-native-vector-icons/Fonts/Ionicons.ttf'),
    FontAwesome6Brands: require('react-native-vector-icons/Fonts/FontAwesome6_Brands.ttf'),
    'Poppins-Regular': require('./src/assets/fonts/Poppins-Regular.ttf'),
    'Poppins-Medium': require('./src/assets/fonts/Poppins-Medium.ttf'),
    'Poppins-SemiBold': require('./src/assets/fonts/Poppins-SemiBold.ttf'),
    'Poppins-Bold': require('./src/assets/fonts/Poppins-Bold.ttf'),
    'Poppins-ExtraBold': require('./src/assets/fonts/Poppins-ExtraBold.ttf'),
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <CartProvider>
        {path === '/checkout' ? (
          <CheckoutScreen onBack={() => navigate('/')} />
        ) : (
          <RestaurantScreen onNavigateToCheckout={() => navigate('/checkout')} />
        )}
      </CartProvider>
    </SafeAreaProvider>
  );
}