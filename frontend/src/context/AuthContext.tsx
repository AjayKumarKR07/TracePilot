import React, { createContext, useCallback, useEffect, useState } from 'react';
import { authApi } from '../api/auth';
import type { LoginRequest, RegisterRequest, TokenResponse, User, VerifyOtpRequest } from '../types/auth';
import { isJwtExpired, storage } from '../utils/storage';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  requestOtp: (email: string) => Promise<string>;
  verifyOtp: (data: VerifyOtpRequest) => Promise<TokenResponse>;
  resendOtp: (email: string) => Promise<string>;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<string>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  switchRole: (targetUserId: number) => Promise<TokenResponse>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getValidInitialToken(): string | null {
  const raw = storage.getToken();
  if (!raw || isJwtExpired(raw)) {
    if (raw) storage.clearAll();
    return null;
  }
  return raw;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => getValidInitialToken());
  const [user, setUser] = useState<User | null>(() => (getValidInitialToken() ? storage.getUser<User>() : null));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshMe = useCallback(async () => {
    const currentToken = storage.getToken();
    if (!currentToken || isJwtExpired(currentToken)) {
      if (currentToken) storage.clearAll();
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }
    try {
      const currentUser = await authApi.getMe();
      setUser(currentUser);
      storage.setUser(currentUser);
    } catch {
      storage.clearAll();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();

    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [refreshMe]);

  const requestOtp = async (email: string): Promise<string> => {
    const resp = await authApi.requestOtp({ email });
    return resp.message;
  };

  const verifyOtp = async (data: VerifyOtpRequest): Promise<TokenResponse> => {
    setIsLoading(true);
    try {
      const tokenResp = await authApi.verifyOtp(data);
      if (tokenResp.access_token) {
        storage.setToken(tokenResp.access_token);
        storage.setUser(tokenResp.user);
        setToken(tokenResp.access_token);
        setUser(tokenResp.user);
      }
      return tokenResp;
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = async (email: string): Promise<string> => {
    const resp = await authApi.resendOtp({ email });
    return resp.message;
  };

  const login = async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const tokenResp = await authApi.login(data);
      storage.setToken(tokenResp.access_token);
      storage.setUser(tokenResp.user);
      setToken(tokenResp.access_token);
      setUser(tokenResp.user);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterRequest): Promise<string> => {
    const resp = await authApi.register(data);
    return resp.message;
  };

  const logout = async () => {
    try {
      if (token) {
        await authApi.logout();
      }
    } catch {
      // Ignore errors on logout
    } finally {
      storage.clearAll();
      setUser(null);
      setToken(null);
    }
  };

  const switchRole = async (targetUserId: number): Promise<TokenResponse> => {
    setIsLoading(true);
    try {
      const tokenResp = await authApi.switchRole(targetUserId);
      if (tokenResp.access_token) {
        storage.setToken(tokenResp.access_token);
        storage.setUser(tokenResp.user);
        setToken(tokenResp.access_token);
        setUser(tokenResp.user);
      }
      return tokenResp;
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    requestOtp,
    verifyOtp,
    resendOtp,
    login,
    register,
    logout,
    refreshMe,
    switchRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
