import { QueryClient, useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchCategories, fetchProduct, fetchProducts, fetchProductsByCategory } from './api';
import type { Product } from './types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 min
      gcTime: 10 * 60 * 1000, // 10 min
    },
  },
});

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (category?: string) => [...productKeys.lists(), { category }] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
  categories: () => [...productKeys.all, 'categories'] as const,
};

export const useProducts = (category?: string) => {
  return useQuery<Product[], Error>({
    queryKey: productKeys.list(category),
    queryFn: () => category ? fetchProductsByCategory(category) : fetchProducts(),
  });
};

export const useProduct = (id: number, options?: Omit<UseQueryOptions<Product, Error>, 'queryKey' | 'queryFn'>) => {
  return useQuery<Product, Error>({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProduct(id),
    enabled: !!id,
    ...options,
  });
};

export const useCategories = () => {
  return useQuery<string[], Error>({
    queryKey: productKeys.categories(),
    queryFn: () => fetchCategories(),
  });
};