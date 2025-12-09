import { useCart } from '@/contexts/CartContext';
import { useCategories, useProducts } from '@/lib/queries';
import type { Product } from '@/lib/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Shop() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const router = useRouter();
  const { itemCount, cart, addToCart, updateQuantity } = useCart();
  
  const { data: products, isLoading, error, refetch } = useProducts(selectedCategory);
  const { data: categories } = useCategories();

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (!search.trim()) return products;
    
    const searchLower = search.toLowerCase();
    return products.filter(p =>
      p.title.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      p.category.toLowerCase().includes(searchLower)
    );
  }, [products, search]);

  const getCartQuantity = (productId: number) => cart.find(c => c.product.id === productId)?.quantity || 0;

  const handleAddToCart = (product: Product, e: any) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleUpdateQuantity = (productId: number, quantity: number, e: any) => {
    e.stopPropagation();
    updateQuantity(productId, quantity);
  };

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
          <Text style={styles.errorTitle}>Failed to load products</Text>
          <Text style={styles.errorMessage}>{error.message}</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Browse Products</Text>
          <TouchableOpacity onPress={() => router.push('/cart')} style={styles.cartIconButton}>
            <Ionicons name="cart-outline" size={28} color="#111827" />
            {itemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products..."
            style={styles.searchInput}
            placeholderTextColor="#9ca3af"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={20} color="#6b7280" />
            </TouchableOpacity>
          )}
        </View>

        {categories && categories.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryContainer}
          >
            <TouchableOpacity
              onPress={() => setSelectedCategory(undefined)}
              style={[styles.categoryChip, !selectedCategory && styles.categoryChipActive]}
            >
              <Text style={[styles.categoryChipText, !selectedCategory && styles.categoryChipTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            {categories.map(category => (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[styles.categoryChip, selectedCategory === category && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryChipText, selectedCategory === category && styles.categoryChipTextActive]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={({ item }) => {
            const quantity = getCartQuantity(item.id);
            return (
              <TouchableOpacity onPress={() => router.push(`/product/${item.id}`)} style={styles.productCard}>
                <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="contain" />
                <View style={styles.productInfo}>
                  <Text style={styles.productTitle} numberOfLines={2}>{item.title}</Text>
                  <View style={styles.productFooter}>
                    <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={14} color="#fbbf24" />
                      <Text style={styles.ratingText}>{item.rating.rate}</Text>
                    </View>
                  </View>
                  {quantity > 0 ? (
                    <View style={styles.cartControls}>
                      <TouchableOpacity onPress={(e) => handleUpdateQuantity(item.id, quantity - 1, e)} style={styles.cartButton}>
                        <Ionicons name="remove" size={16} color="#ffffff" />
                      </TouchableOpacity>
                      <Text style={styles.cartQuantity}>{quantity}</Text>
                      <TouchableOpacity onPress={(e) => handleUpdateQuantity(item.id, quantity + 1, e)} style={styles.cartButton}>
                        <Ionicons name="add" size={16} color="#ffffff" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity onPress={(e) => handleAddToCart(item, e)} style={styles.addButton}>
                      <Ionicons name="cart-outline" size={16} color="#ffffff" />
                      <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={filteredProducts.length === 0 ? styles.emptyListContent : styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptyMessage}>
                {search ? `No results for "${search}"` : 'Try a different category'}
              </Text>
              {search && (
                <TouchableOpacity onPress={() => setSearch('')} style={styles.clearButton}>
                  <Text style={styles.clearButtonText}>Clear Search</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  errorTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginTop: 16, marginBottom: 8 },
  errorMessage: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 24 },
  retryButton: { backgroundColor: '#3b82f6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  retryButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  header: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 8, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
  cartIconButton: { position: 'relative' },
  cartBadge: { position: 'absolute', top: -8, right: -8, backgroundColor: '#ef4444', borderRadius: 10, width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  cartBadgeText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f3f4f6', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12 },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 16, color: '#111827' },
  categoryScroll: { marginBottom: 8 },
  categoryContainer: { gap: 8 },
  categoryChip: { backgroundColor: '#f3f4f6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#e5e7eb' },
  categoryChipActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  categoryChipText: { fontSize: 14, fontWeight: '500', color: '#6b7280', textTransform: 'capitalize' },
  categoryChipTextActive: { color: '#ffffff' },
  listContent: { padding: 16 },
  emptyListContent: { flexGrow: 1, padding: 16 },
  columnWrapper: { gap: 12 },
  productCard: { flex: 1, backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden', marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
  productImage: { width: '100%', height: 160, backgroundColor: '#f9fafb' },
  productInfo: { padding: 12 },
  productTitle: { fontSize: 13, fontWeight: '600', color: '#111827', marginBottom: 8, minHeight: 36 },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  productPrice: { fontSize: 16, fontWeight: 'bold', color: '#3b82f6' },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 12, color: '#6b7280' },
  cartControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#3b82f6', borderRadius: 8, justifyContent: 'space-between', paddingVertical: 6 },
  cartButton: { paddingHorizontal: 12, paddingVertical: 4 },
  cartQuantity: { fontSize: 14, fontWeight: 'bold', color: '#ffffff', minWidth: 30, textAlign: 'center' },
  addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#3b82f6', borderRadius: 8, paddingVertical: 8, gap: 6 },
  addButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginTop: 16, marginBottom: 8 },
  emptyMessage: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 16 },
  clearButton: { backgroundColor: '#3b82f6', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  clearButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
