import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem, Order } from './types';

export const STORAGE_KEYS = {
  CART: '@pocket_bazaar:cart',
  ORDERS: '@pocket_bazaar:orders',
} as const;

export const saveCart = async (cart: CartItem[]): Promise<void> => {
  await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
};

export const loadCart = async (): Promise<CartItem[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.CART);
  return data ? JSON.parse(data) : [];
};

export const saveOrder = async (order: Order): Promise<void> => {
  const orders = await loadOrders();
  orders.unshift(order);
  await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
};

export const loadOrders = async (): Promise<Order[]> => {
  const data = await AsyncStorage.getItem(STORAGE_KEYS.ORDERS);
  return data ? JSON.parse(data) : [];
};