import { createContext, useContext, useState, useCallback, useMemo, ReactNode, useEffect } from 'react';
import { User, UserRole } from '../types';
import { mockUsers } from '../lib/mockData';
import { api, setToken, ApiError } from '../lib/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  getAllUsers: () => User[];
  deleteUser: (userId: string) => void;
  getOnlineUsers: () => User[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Không persist users vào localStorage, chỉ giữ trong memory
const ONLINE_USERS_KEY = 'online_users';

const getOnlineUserIds = (): Set<string> => {
  try {
    const data = localStorage.getItem(ONLINE_USERS_KEY);
    return data ? new Set(JSON.parse(data)) : new Set();
  } catch {
    return new Set();
  }
};

const saveOnlineUserIds = (ids: Set<string>) => {
  localStorage.setItem(ONLINE_USERS_KEY, JSON.stringify(Array.from(ids)));
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([...mockUsers]);
  const [user, setUser] = useState<User | null>(null);
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(getOnlineUserIds());

  // Update online status when component mounts
  useEffect(() => {
    saveOnlineUserIds(onlineUserIds);
  }, [onlineUserIds]);

  const emptyStats = {
    totalSolved: 0, easyCount: 0, mediumCount: 0, hardCount: 0, accuracy: 0, totalSubmissions: 0,
  };

  // Lỗi mạng / lỗi server -> báo cho người dùng; lỗi "dự kiến" (sai mật khẩu, trùng email...) để trang tự xử lý
  const reportUnexpected = (err: unknown, expectedStatuses: number[]) => {
    if (err instanceof ApiError && expectedStatuses.includes(err.status)) return;
    toast.error(err instanceof Error ? err.message : 'Có lỗi xảy ra');
  };

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { token, user: apiUser } = await api.login(email, password);
      setToken(token);

      const existing = users.find(u => u.id === apiUser.id || u.email === apiUser.email);
      const updatedUser: User = {
        organizationIds: [],
        stats: emptyStats,
        ...existing,
        id: apiUser.id,
        name: apiUser.name,
        email: apiUser.email,
        role: apiUser.role,
        isOnline: true,
        lastLoginTime: new Date().toISOString(),
      };
      setUser(updatedUser);
      setOnlineUserIds(prev => {
        const newSet = new Set(prev);
        newSet.add(updatedUser.id);
        saveOnlineUserIds(newSet);
        return newSet;
      });
      setUsers(prev =>
        prev.some(u => u.id === updatedUser.id)
          ? prev.map(u => (u.id === updatedUser.id ? updatedUser : u))
          : [...prev, updatedUser]
      );
      return true;
    } catch (err) {
      reportUnexpected(err, [401]);
      return false;
    }
  }, [users]);

  const register = useCallback(async (email: string, password: string, name: string, role: UserRole) => {
    try {
      const created = await api.register(email, password, name, role);
      const newUser: User = {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        organizationIds: [],
        stats: emptyStats,
      };
      setUsers(prev => [...prev, newUser]);
      return true;
    } catch (err) {
      reportUnexpected(err, [409]);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setOnlineUserIds(prev => {
      const newSet = new Set(prev);
      if (user) {
        newSet.delete(user.id);
        saveOnlineUserIds(newSet);
      }
      return newSet;
    });
  }, [user]);

  const resetPassword = useCallback(async (email: string, newPassword: string) => {
    try {
      await api.resetPassword(email, newPassword);
      return true;
    } catch (err) {
      reportUnexpected(err, [404]);
      return false;
    }
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    if (!user) return false;
    try {
      await api.changePassword(currentPassword, newPassword);
      return true;
    } catch (err) {
      reportUnexpected(err, [401]);
      return false;
    }
  }, [user]);

  const getAllUsers = useCallback(() => users, [users]);

  const deleteUser = useCallback((userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  }, []);

  const getOnlineUsers = useCallback(() => {
    return users.filter(u => onlineUserIds.has(u.id));
  }, [users, onlineUserIds]);

  const value = useMemo(() => ({
    user,
    login,
    register,
    logout,
    resetPassword,
    changePassword,
    getAllUsers,
    deleteUser,
    getOnlineUsers,
  }), [user, login, register, logout, resetPassword, changePassword, getAllUsers, deleteUser, getOnlineUsers]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}