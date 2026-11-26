import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { Problem } from '../types';
import { mockProblems } from '../lib/mockData';
import { useAuth } from './AuthContext';
import { useActivity } from './ActivityContext';

interface ProblemsContextType {
  problems: Problem[];
  addProblem: (problem: Omit<Problem, 'id' | 'createdAt'>) => void;
  updateProblem: (problemId: string, updates: Partial<Problem>) => void;
  deleteProblem: (problemId: string) => void;
  getProblemById: (problemId: string) => Problem | undefined;
}

const ProblemsContext = createContext<ProblemsContextType | undefined>(undefined);

export function ProblemsProvider({ children }: { children: ReactNode }) {
  const [problems, setProblems] = useState<Problem[]>([...mockProblems]);
  const { user } = useAuth();
  const { addActivity } = useActivity();

  const addProblem = useCallback((problem: Omit<Problem, 'id' | 'createdAt'>) => {
    const newProblem: Problem = {
      ...problem,
      id: 'prob_' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    setProblems(prev => [newProblem, ...prev]);

    // Log activity
    if (user) {
      addActivity({
        userId: user.id,
        type: 'problem_create',
        description: `Tạo bài tập mới`,
        metadata: {
          problemId: newProblem.id,
          problemTitle: newProblem.title,
        },
      });
    }
  }, [user, addActivity]);

  const updateProblem = useCallback((problemId: string, updates: Partial<Problem>) => {
    const problem = problems.find(p => p.id === problemId);
    setProblems(prev => prev.map(p => 
      p.id === problemId ? { ...p, ...updates } : p
    ));

    // Log activity
    if (user && problem) {
      addActivity({
        userId: user.id,
        type: 'problem_update',
        description: `Cập nhật bài tập`,
        metadata: {
          problemId: problemId,
          problemTitle: problem.title,
        },
      });
    }
  }, [user, problems, addActivity]);

  const deleteProblem = useCallback((problemId: string) => {
    const problem = problems.find(p => p.id === problemId);
    setProblems(prev => prev.filter(p => p.id !== problemId));

    // Log activity
    if (user && problem) {
      addActivity({
        userId: user.id,
        type: 'problem_delete',
        description: `Xoá bài tập`,
        metadata: {
          problemId: problemId,
          problemTitle: problem.title,
        },
      });
    }
  }, [user, problems, addActivity]);

  const getProblemById = useCallback((problemId: string) => {
    return problems.find(p => p.id === problemId);
  }, [problems]);

  const value = useMemo(() => ({
    problems,
    addProblem,
    updateProblem,
    deleteProblem,
    getProblemById,
  }), [problems, addProblem, updateProblem, deleteProblem, getProblemById]);

  return (
    <ProblemsContext.Provider value={value}>
      {children}
    </ProblemsContext.Provider>
  );
}

export function useProblems() {
  const context = useContext(ProblemsContext);
  if (!context) throw new Error('useProblems must be used within a ProblemsProvider');
  return context;
}