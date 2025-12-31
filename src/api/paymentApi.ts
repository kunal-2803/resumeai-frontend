import axios, { AxiosError } from 'axios';

// API base URL - adjust this based on your backend configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface CreateOrderResponse {
  success: boolean;
  data: {
    orderId: string;
    paymentSessionId: string;
    amount: number;
    currency: string;
  };
  error?: string;
}

export interface OrderStatusResponse {
  success: boolean;
  data: {
    orderId: string;
    status: 'pending' | 'paid' | 'failed' | 'cancelled';
    amount: number;
    currency: string;
    transactionDetails?: {
      transactionId?: string;
      paymentMethod?: string;
      paymentStatus?: string;
      amount?: number;
      currency?: string;
      paymentTime?: string;
      failureReason?: string;
    };
    plan?: any;
    createdAt: string;
    updatedAt: string;
  };
  error?: string;
}

/**
 * Create payment order
 */
export const createPaymentOrder = async (planId: string): Promise<CreateOrderResponse> => {
  try {
    const response = await apiClient.post('/payment/create-order', { planId });
    return response.data;
  } catch (error) {
    console.error('Error creating payment order:', error);
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to create payment order');
    }
    throw error;
  }
};

/**
 * Get order status
 */
export const getOrderStatus = async (orderId: string): Promise<OrderStatusResponse> => {
  try {
    const response = await apiClient.get(`/payment/order/${orderId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching order status:', error);
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to fetch order status');
    }
    throw error;
  }
};

