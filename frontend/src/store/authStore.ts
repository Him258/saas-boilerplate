import { create } from 'zustand';
import axios from 'axios';

interface UserRole {
  name: string;
  permissions: string[];
}

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  roles: UserRole[];
  tenant: {
    id: string;
    name: string;
  } | null;
}

interface AuthState {
  user: User | null;
  token: string | null;
  tenantId: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<string>;
  checkAuth: () => Promise<void>;
  setTenant: (tenantId: string | null) => void;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  tenantId: null,
  isAuthenticated: false,
  isLoading: true,

  setTenant: (tenantId) => set({ tenantId }),

  login: async (credentials) => {
    set({ isLoading: true });
    try {
      const response = await axios.post(`${API_URL}/auth/login`, credentials, {
        withCredentials: true,
      });
      const { accessToken, data } = response.data;
      
      set({
        user: data,
        token: accessToken,
        tenantId: data.tenantId,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({ isLoading: false });
      throw error.response?.data?.message || 'Login failed';
    }
  },

  register: async (registerData) => {
    set({ isLoading: true });
    try {
      await axios.post(`${API_URL}/auth/register`, registerData);
      set({ isLoading: false });
    } catch (error: any) {
      set({ isLoading: false });
      throw error.response?.data?.message || 'Registration failed';
    }
  },

  logout: async () => {
    try {
      await axios.post(`${API_URL}/auth/logout`, {}, { withCredentials: true });
    } catch (e) {
      // ignore logout errors
    } finally {
      set({
        user: null,
        token: null,
        tenantId: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  refresh: async () => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const { accessToken } = response.data;
      
      // If we don't have user fetched, fetch user profile or decode token
      // For this boilerplate, the login endpoint returned full user, but on refresh, we can decode token
      // or make a GET /me request. Let's make a mock decode or fetch.
      // Since refresh response only returned accessToken, we can fetch user profile or update token
      set({ token: accessToken, isAuthenticated: true });
      return accessToken;
    } catch (error) {
      set({
        user: null,
        token: null,
        tenantId: null,
        isAuthenticated: false,
      });
      throw error;
    }
  },

  checkAuth: async () => {
    set({ isLoading: true });
    try {
      // In refresh, we get access token.
      const token = await get().refresh();
      
      // Fetch user profile to populate state using the new token
      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const userProfile = response.data.data;
      set({
        user: userProfile,
        tenantId: userProfile.tenantId,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        user: null,
        token: null,
        tenantId: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },
}));
