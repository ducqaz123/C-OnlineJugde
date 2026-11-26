import { createContext, useContext, useState, useCallback, useMemo, ReactNode, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface LearningProgress {
  [pathId: string]: {
    theoryCompleted: boolean;
    completedAt?: string;
  };
}

interface LearningProgressContextType {
  progressData: LearningProgress;
  markTheoryComplete: (pathId: string) => void;
  isTheoryCompleted: (pathId: string) => boolean;
}

const LearningProgressContext = createContext<LearningProgressContextType | undefined>(undefined);

const STORAGE_KEY = 'cpp_judge_learning_progress';

export function LearningProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  
  // Load initial state from localStorage based on user
  const [progressData, setProgressData] = useState<LearningProgress>(() => {
    if (!user) return {};
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return {};
      
      const allProgress = JSON.parse(stored);
      // Return progress for current user only
      return allProgress[user.id] || {};
    } catch (error) {
      console.error('Error loading learning progress:', error);
      return {};
    }
  });

  // Save to localStorage whenever progressData changes
  useEffect(() => {
    if (!user) return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const allProgress = stored ? JSON.parse(stored) : {};
      
      // Update progress for current user
      allProgress[user.id] = progressData;
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allProgress));
    } catch (error) {
      console.error('Error saving learning progress:', error);
    }
  }, [progressData, user]);

  // Load progress when user changes
  useEffect(() => {
    if (!user) {
      setProgressData({});
      return;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setProgressData({});
        return;
      }
      
      const allProgress = JSON.parse(stored);
      setProgressData(allProgress[user.id] || {});
    } catch (error) {
      console.error('Error loading learning progress for user:', error);
      setProgressData({});
    }
  }, [user?.id]);

  const markTheoryComplete = useCallback((pathId: string) => {
    setProgressData(prev => ({
      ...prev,
      [pathId]: {
        theoryCompleted: true,
        completedAt: new Date().toISOString(),
      }
    }));
  }, []);

  const isTheoryCompleted = useCallback((pathId: string) => {
    return progressData[pathId]?.theoryCompleted || false;
  }, [progressData]);

  const value = useMemo(() => ({
    progressData,
    markTheoryComplete,
    isTheoryCompleted,
  }), [progressData, markTheoryComplete, isTheoryCompleted]);

  return (
    <LearningProgressContext.Provider value={value}>
      {children}
    </LearningProgressContext.Provider>
  );
}

export function useLearningProgress() {
  const context = useContext(LearningProgressContext);
  if (!context) throw new Error('useLearningProgress must be used within a LearningProgressProvider');
  return context;
}