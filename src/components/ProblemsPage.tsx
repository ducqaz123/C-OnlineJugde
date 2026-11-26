import { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Filter, CheckCircle2, Edit, FileCode, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { useAuth } from '../contexts/AuthContext';
import { useProblems } from '../contexts/ProblemsContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { Problem } from '../types';
import { PROBLEM_CATEGORIES } from '../lib/constants';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface ProblemsPageProps {
  onSelectProblem: (problem: Problem) => void;
  onCreateProblem: () => void;
  onEditProblem?: (problem: Problem) => void;
  categoryFilter?: string | null;
  setCategoryFilter?: (category: string | null) => void;
}

export function ProblemsPage({ onSelectProblem, onCreateProblem, onEditProblem, categoryFilter: propCategoryFilter, setCategoryFilter: setPropCategoryFilter }: ProblemsPageProps) {
  const { user } = useAuth();
  const { problems, deleteProblem } = useProblems();
  const { submissions } = useSubmissions();
  const { organizations } = useOrganizations();
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('all');
  const [localCategoryFilter, setLocalCategoryFilter] = useState<string>('all');
  const [deleteDialog, setDeleteDialog] = useState<Problem | null>(null);

  const canCreate = user?.role === 'admin';
  const canEdit = user?.role === 'admin';
  const canDelete = user?.role === 'admin';

  // Use prop category filter if provided, otherwise use local state
  const categoryFilter = propCategoryFilter || localCategoryFilter;
  const setCategoryFilter = (value: string) => {
    if (setPropCategoryFilter && propCategoryFilter !== undefined) {
      setPropCategoryFilter(value === 'all' ? null : value);
    }
    setLocalCategoryFilter(value);
  };

  // Auto-set category filter when prop changes
  useEffect(() => {
    if (propCategoryFilter) {
      setLocalCategoryFilter(propCategoryFilter);
    }
  }, [propCategoryFilter]);

  // Filter problems based on user role and organization
  const visibleProblems = useMemo(() => {
    if (!user) return [];

    return problems.filter(problem => {
      // Admin sees all problems
      if (user.role === 'admin') return true;

      // Teacher sees:
      // - Their own problems (only if not assigned to any organization)
      // - Admin problems (only if public)
      // - Public problems (no organizationId)
      if (user.role === 'teacher') {
        const isOwnProblem = problem.createdBy === user.id;
        const isAdminProblem = problem.createdBy === 'admin1';
        const isPublic = !problem.organizationId;
        
        // If problem belongs to an organization, don't show it in the main list
        if (problem.organizationId) return false;
        
        return (isOwnProblem || isAdminProblem) && isPublic;
      }

      // Student sees:
      // - Only public problems (no organizationId)
      // - Problems from their organizations are shown only in organization detail page
      return !problem.organizationId;
    });
  }, [problems, user, organizations]);

  const filteredProblems = useMemo(() => {
    return visibleProblems
      .filter((problem) => {
        const matchesSearch = problem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             problem.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesDifficulty = difficultyFilter === 'all' || problem.difficulty === difficultyFilter;
        const matchesCategory = categoryFilter === 'all' || problem.category === categoryFilter;
        return matchesSearch && matchesDifficulty && matchesCategory;
      })
      .sort((a, b) => {
        // Sắp xếp theo category trước
        if (a.category !== b.category) {
          return a.category.localeCompare(b.category);
        }
        // Sau đó sắp xếp theo độ khó
        const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
        return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty];
      });
  }, [visibleProblems, searchQuery, difficultyFilter, categoryFilter]);

  const getSolvedStatus = (problemId: string) => {
    const submission = submissions.find(
      s => s.problemId === problemId && s.userId === user?.id && s.status === 'accepted'
    );
    return !!submission;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Dễ';
      case 'medium': return 'Trung bình';
      case 'hard': return 'Khó';
      default: return difficulty;
    }
  };

  const handleDeleteProblem = () => {
    if (!deleteDialog) return;
    
    deleteProblem(deleteDialog.id);
    toast.success(`Đã xóa bài tập "${deleteDialog.title}"`);
    setDeleteDialog(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Danh sách bài tập</h2>
          <p className="text-gray-600">Luyện tập lập trình C++</p>
        </div>
        {canCreate && (
          <Button onClick={onCreateProblem}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo bài tập mới
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm bài tập..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="easy">Dễ</SelectItem>
                <SelectItem value="medium">Trung bình</SelectItem>
                <SelectItem value="hard">Khó</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                {PROBLEM_CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            {filteredProblems.map((problem) => {
              const isSolved = getSolvedStatus(problem.id);
              return (
                <div
                  key={problem.id}
                  onClick={() => onSelectProblem(problem)}
                  className="p-4 border rounded-lg hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {isSolved && (
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                        )}
                        <h3 className="text-lg">{problem.title}</h3>
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                          {problem.category}
                        </Badge>
                        <Badge className={getDifficultyColor(problem.difficulty)}>
                          {getDifficultyText(problem.difficulty)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>⏱️ {problem.timeLimit}s</span>
                        <span>💾 {problem.memoryLimit}MB</span>
                        <span>📝 {problem.testCases.length} test cases</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        {problem.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        Giải →
                      </Button>
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditProblem?.(problem);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteDialog(problem);
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProblems.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <FileCode className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Không tìm thấy bài tập nào</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteDialog} onOpenChange={(open) => !open && setDeleteDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa bài tập</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa bài tập <strong>"{deleteDialog?.title}"</strong>?
              <br />
              Hành động này không thể hoàn tác và sẽ xóa tất cả các bài nộp liên quan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProblem}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa bài tập
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}