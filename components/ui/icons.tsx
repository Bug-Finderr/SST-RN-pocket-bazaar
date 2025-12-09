import { Ionicons } from "@expo/vector-icons";

interface IconProps {
  color: string;
  size: number;
}

export const HomeIcon = ({ color, size }: IconProps) => (
  <Ionicons name="home-outline" size={size} color={color} />
);

export const ShopIcon = ({ color, size }: IconProps) => (
  <Ionicons name="grid-outline" size={size} color={color} />
);

export const CartIcon = ({ color, size }: IconProps) => (
  <Ionicons name="cart-outline" size={size} color={color} />
);

export const OrdersIcon = ({ color, size }: IconProps) => (
  <Ionicons name="receipt-outline" size={size} color={color} />
);