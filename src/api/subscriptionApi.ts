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

export interface Plan {
  id: string;
  name: string;
  type: 'free' | 'pro' | 'premium';
  price: number;
  currency: string;
  maxResumes: number;
  maxATSChecks: number;
  features: {
    aiRewriteSuggestions: boolean;
    priorityProcessing: boolean;
    resumeVersions: boolean;
  };
}

export interface UserSubscription {
  id: string;
  userId: string;
  plan: Plan;
  status: 'active' | 'expired';
  usage: {
    resumes: number;
    atsChecks: number;
  };
  left: {
    resumes: number;
    atsChecks: number;
  };
  startDate: string;
  endDate?: string;
}

/**
 * Get current user's subscription
 */
export const getMySubscription = async (): Promise<{
  success: boolean;
  subscription: UserSubscription;
}> => {
  try {
    const response = await apiClient.get('/subscription/me');
    return {
      success: response.data.success,
      subscription: response.data.subscription,
    };
  } catch (error) {
    console.error('Error fetching subscription:', error);
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to fetch subscription');
    }
    throw error;
  }
};

/**
 * Get all available plans
 */
export const getAllPlans = async (): Promise<{
  success: boolean;
  plans: Plan[];
}> => {
  try {
    const response = await apiClient.get('/subscription/plans');
    return {
      success: response.data.success,
      plans: response.data.plans,
    };
  } catch (error) {
    console.error('Error fetching plans:', error);
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to fetch plans');
    }
    throw error;
  }
};

/**
 * Update subscription plan
 */
export const updateSubscription = async (planId: string): Promise<{
  success: boolean;
  message: string;
  subscription: UserSubscription;
}> => {
  try {
    const response = await apiClient.put('/subscription/update', { planId });
    return {
      success: response.data.success,
      message: response.data.message,
      subscription: response.data.subscription,
    };
  } catch (error) {
    console.error('Error updating subscription:', error);
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error: string }>;
      throw new Error(axiosError.response?.data?.error || 'Failed to update subscription');
    }
    throw error;
  }
};

