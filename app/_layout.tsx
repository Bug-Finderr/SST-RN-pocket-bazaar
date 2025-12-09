import { CartIcon, HomeIcon, OrdersIcon, ShopIcon } from '@/components/ui/icons';
import { CartProvider } from '@/contexts/CartContext';
import { queryClient } from '@/lib/queries';
import { QueryClientProvider } from '@tanstack/react-query';
import { Tabs } from 'expo-router';

export default function Layout() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Tabs
          screenOptions={{
            tabBarActiveTintColor: '#3b82f6',
            tabBarInactiveTintColor: '#9ca3af',
            headerShown: false,
            tabBarStyle: {
              backgroundColor: '#ffffff',
              borderTopWidth: 1,
              borderTopColor: '#e5e7eb',
              height: 60,
              paddingBottom: 8,
              paddingTop: 8,
            },
          }}
        >
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: HomeIcon,
            }}
          />
          <Tabs.Screen
            name="shop"
            options={{
              title: 'Shop',
              tabBarIcon: ShopIcon,
            }}
          />
          <Tabs.Screen
            name="cart"
            options={{
              title: 'Cart',
              tabBarIcon: CartIcon,
            }}
          />
          <Tabs.Screen
            name="orders"
            options={{
              title: 'Orders',
              tabBarIcon: OrdersIcon,
            }}
          />
          <Tabs.Screen
            name="product/[id]"
            options={{
              href: null,
            }}
          />
          <Tabs.Screen
            name="checkout"
            options={{
              href: null,
            }}
          />
        </Tabs>
      </CartProvider>
    </QueryClientProvider>
  );
}