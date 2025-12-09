import type { Product } from './types';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://fakestoreapi.com';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 10000); // 10 sec

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw error;
  } finally {
    clearTimeout(id);
  }
}

export const fetchProducts = async (): Promise<Product[]> => {
  return request<Product[]>('/products');
};

export const fetchProduct = async (id: number): Promise<Product> => {
  return request<Product>(`/products/${id}`);
};

export const fetchCategories = async (): Promise<string[]> => {
  return request<string[]>('/products/categories');
};

export const fetchProductsByCategory = async (category: string): Promise<Product[]> => {
  return request<Product[]>(`/products/category/${category}`);
};