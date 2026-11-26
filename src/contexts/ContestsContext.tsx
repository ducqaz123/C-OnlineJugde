import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { Contest, Submission } from '../types';
import { mockContests } from '../lib/mockData';

interface ContestSubmission extends Submission {
  contestId: string;
}

interface ContestsContextType {
  contests: Contest[];
  contestSubmissions: ContestSubmission[];
  createContest: (contest: Omit<Contest, 'id' | 'participants'>) => void;
  updateContest: (contestId: string, contest: Partial<Contest>) => void;
  deleteContest: (contestId: string) => void;
  joinContest: (contestId: string, userId: string) => void;
  leaveContest: (contestId: string, userId: string) => void;
  submitToContest: (submission: Omit<ContestSubmission, 'id' | 'submittedAt'>) => void;
  getContestSubmissions: (contestId: string, userId?: string) => ContestSubmission[];
  getLeaderboard: (contestId: string) => Array<{
    userId: string;
    score: number;
    solvedCount: number;
    totalTime: number;
    lastSubmission: string;
  }>;
}

const ContestsContext = createContext<ContestsContextType | undefined>(undefined);

export function ContestsProvider({ children }: { children: ReactNode }) {
  const [contests, setContests] = useState<Contest[]>([...mockContests]);
  const [contestSubmissions, setContestSubmissions] = useState<ContestSubmission[]>([]);

  const createContest = useCallback((contest: Omit<Contest, 'id' | 'participants'>) => {
    const newContest: Contest = {
      ...contest,
      id: 'contest_' + Date.now(),
      participants: [],
    };
    setContests(prev => [newContest, ...prev]);
  }, []);

  const updateContest = useCallback((contestId: string, updates: Partial<Contest>) => {
    setContests(prev => prev.map(c => 
      c.id === contestId ? { ...c, ...updates } : c
    ));
  }, []);

  const deleteContest = useCallback((contestId: string) => {
    setContests(prev => prev.filter(c => c.id !== contestId));
    setContestSubmissions(prev => prev.filter(s => s.contestId !== contestId));
  }, []);

  const joinContest = useCallback((contestId: string, userId: string) => {
    setContests(prev => prev.map(c => {
      if (c.id === contestId && !c.participants.includes(userId)) {
        return { ...c, participants: [...c.participants, userId] };
      }
      return c;
    }));
  }, []);

  const leaveContest = useCallback((contestId: string, userId: string) => {
    setContests(prev => prev.map(c => {
      if (c.id === contestId) {
        return { ...c, participants: c.participants.filter(id => id !== userId) };
      }
      return c;
    }));
  }, []);

  const submitToContest = useCallback((submission: Omit<ContestSubmission, 'id' | 'submittedAt'>) => {
    const newSubmission: ContestSubmission = {
      ...submission,
      id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      submittedAt: new Date().toISOString(),
    };
    setContestSubmissions(prev => [newSubmission, ...prev]);
  }, []);

  const getContestSubmissions = useCallback((contestId: string, userId?: string) => {
    return contestSubmissions.filter(s => 
      s.contestId === contestId && (!userId || s.userId === userId)
    );
  }, [contestSubmissions]);

  const getLeaderboard = useCallback((contestId: string) => {
    const contest = contests.find(c => c.id === contestId);
    if (!contest) return [];

    const userScores = new Map<string, {
      score: number;
      solvedCount: number;
      totalTime: number;
      lastSubmission: string;
    }>();

    // Get all submissions for this contest
    const submissions = contestSubmissions.filter(s => s.contestId === contestId);

    // Calculate scores for each user
    submissions.forEach(sub => {
      if (!userScores.has(sub.userId)) {
        userScores.set(sub.userId, {
          score: 0,
          solvedCount: 0,
          totalTime: 0,
          lastSubmission: sub.submittedAt,
        });
      }

      const userData = userScores.get(sub.userId)!;
      
      // Only count best submission per problem
      const problemSubmissions = submissions.filter(
        s => s.userId === sub.userId && s.problemId === sub.problemId
      );
      const bestScore = Math.max(...problemSubmissions.map(s => s.score));
      
      if (sub.score === bestScore && sub.status === 'accepted') {
        userData.solvedCount++;
        userData.score += sub.score;
      }

      userData.totalTime += sub.executionTime || 0;
      if (new Date(sub.submittedAt) > new Date(userData.lastSubmission)) {
        userData.lastSubmission = sub.submittedAt;
      }
    });

    // Convert to array and sort
    return Array.from(userScores.entries())
      .map(([userId, data]) => ({ userId, ...data }))
      .sort((a, b) => {
        // Sort by solved count (descending), then by total time (ascending)
        if (b.solvedCount !== a.solvedCount) {
          return b.solvedCount - a.solvedCount;
        }
        return a.totalTime - b.totalTime;
      });
  }, [contests, contestSubmissions]);

  const value = useMemo(() => ({
    contests,
    contestSubmissions,
    createContest,
    updateContest,
    deleteContest,
    joinContest,
    leaveContest,
    submitToContest,
    getContestSubmissions,
    getLeaderboard,
  }), [
    contests,
    contestSubmissions,
    createContest,
    updateContest,
    deleteContest,
    joinContest,
    leaveContest,
    submitToContest,
    getContestSubmissions,
    getLeaderboard,
  ]);

  return (
    <ContestsContext.Provider value={value}>
      {children}
    </ContestsContext.Provider>
  );
}

export function useContests() {
  const context = useContext(ContestsContext);
  if (!context) throw new Error('useContests must be used within a ContestsProvider');
  return context;
}
