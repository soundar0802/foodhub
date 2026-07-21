import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RestaurantScreen from './src/screens/Restaurant';
import CheckoutScreen from './src/screens/Checkout';
import { CartProvider } from './src/context/CartContext';
import { useUrlPath } from './src/hooks/useUrlPath';

export default function App() {
  const { path, navigate } = useUrlPath();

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
