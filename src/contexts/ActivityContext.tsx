import { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type ActivityType = 
  | 'submission'
  | 'problem_create'
  | 'problem_update'
  | 'problem_delete'
  | 'user_delete'
  | 'cheat_warning'
  | 'contest_create'
  | 'contest_update'
  | 'organization_create';

export interface Activity {
  id: string;
  userId: string;
  type: ActivityType;
  description: string;
  timestamp: string;
  metadata?: {
    problemId?: string;
    problemTitle?: string;
    targetUserId?: string;
    targetUserName?: string;
    contestId?: string;
    contestTitle?: string;
    organizationId?: string;
    organizationName?: string;
    status?: string;
    score?: number;
  };
}

interface ActivityContextType {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  getUserActivities: (userId: string, limit?: number) => Activity[];
  getAllActivities: (limit?: number) => Activity[];
}

const ActivityContext = createContext<ActivityContextType | undefined>(undefined);

export function ActivityProvider({ children }: { children: ReactNode }) {
  const [activities, setActivities] = useState<Activity[]>([]);

  const addActivity = useCallback((activity: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `activity_${Date.now()}_${Math.random()}`,
      timestamp: new Date().toISOString(),
    };
    setActivities(prev => [newActivity, ...prev]);
  }, []);

  const getUserActivities = useCallback((userId: string, limit?: number) => {
    const userActivities = activities.filter(a => a.userId === userId);
    return limit ? userActivities.slice(0, limit) : userActivities;
  }, [activities]);

  const getAllActivities = useCallback((limit?: number) => {
    return limit ? activities.slice(0, limit) : activities;
  }, [activities]);

  return (
    <ActivityContext.Provider value={{ activities, addActivity, getUserActivities, getAllActivities }}>
      {children}
    </ActivityContext.Provider>
  );
}

export function useActivity() {
  const context = useContext(ActivityContext);
  if (context === undefined) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
}
