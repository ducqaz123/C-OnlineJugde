import { createContext, useContext, useState, useCallback, useMemo, ReactNode, useEffect } from 'react';
import { Submission } from '../types';
import { useAuth } from './AuthContext';
import { useActivity } from './ActivityContext';

interface SubmissionContextType {
  submissions: Submission[];
  addSubmission: (submission: Omit<Submission, 'id' | 'submittedAt'>, problemTitle?: string) => void;
  getSubmissionsByProblem: (problemId: string) => Submission[];
  getSubmissionById: (submissionId: string) => Submission | undefined;
  getAllSubmissions: () => Submission[]; // Admin function to get all submissions
}

const SubmissionContext = createContext<SubmissionContextType | undefined>(undefined);

export function SubmissionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { addActivity } = useActivity();
  
  // Không lưu vào localStorage, chỉ giữ trong memory
  // Sử dụng object để lưu submissions của tất cả users
  const [allSubmissions, setAllSubmissions] = useState<Record<string, Submission[]>>({});
  
  // Get submissions của current user
  const submissions = user ? (allSubmissions[user.id] || []) : [];

  // Reset submissions khi user thay đổi
  useEffect(() => {
    if (!user) {
      // Không cần làm gì khi logout, submissions vẫn giữ trong memory cho đến khi reload page
    }
  }, [user?.id]);

  const addSubmission = useCallback((submission: Omit<Submission, 'id' | 'submittedAt'>, problemTitle?: string) => {
    if (!user) return;
    
    const newSubmission: Submission = {
      ...submission,
      id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      submittedAt: new Date().toISOString(),
    };
    
    setAllSubmissions(prev => ({
      ...prev,
      [user.id]: [newSubmission, ...(prev[user.id] || [])]
    }));

    // Log activity
    addActivity({
      userId: user.id,
      type: 'submission',
      description: newSubmission.status === 'accepted' 
        ? `Nộp bài thành công (${newSubmission.score}%)` 
        : `Nộp bài (${newSubmission.score}%)`,
      metadata: {
        problemId: newSubmission.problemId,
        problemTitle: problemTitle,
        status: newSubmission.status,
        score: newSubmission.score,
      },
    });
  }, [user, addActivity]);

  const getSubmissionsByProblem = useCallback((problemId: string) => {
    return submissions.filter(sub => sub.problemId === problemId);
  }, [submissions]);

  const getSubmissionById = useCallback((submissionId: string) => {
    return submissions.find(sub => sub.id === submissionId);
  }, [submissions]);

  // Admin function to get all submissions from all users
  const getAllSubmissionsFunc = useCallback(() => {
    const allSubs: Submission[] = [];
    Object.keys(allSubmissions).forEach(userId => {
      if (allSubmissions[userId] && Array.isArray(allSubmissions[userId])) {
        allSubs.push(...allSubmissions[userId]);
      }
    });
    // Sắp xếp theo thời gian nộp (mới nhất trước)
    return allSubs.sort((a, b) => 
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }, [allSubmissions]);

  const value = useMemo(() => ({
    submissions,
    addSubmission,
    getSubmissionsByProblem,
    getSubmissionById,
    getAllSubmissions: getAllSubmissionsFunc,
  }), [submissions, addSubmission, getSubmissionsByProblem, getSubmissionById, getAllSubmissionsFunc]);

  return (
    <SubmissionContext.Provider value={value}>
      {children}
    </SubmissionContext.Provider>
  );
}

export function useSubmissions() {
  const context = useContext(SubmissionContext);
  if (!context) throw new Error('useSubmissions must be used within a SubmissionProvider');
  return context;
}