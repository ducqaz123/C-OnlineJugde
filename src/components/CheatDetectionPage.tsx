import { useState, useMemo } from 'react';
import { Shield, AlertTriangle, Users, CheckCircle2, XCircle, Filter, Send, Eye, ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useActivity } from '../contexts/ActivityContext';
import { PROBLEM_CATEGORIES } from '../lib/constants';
import { toast } from 'sonner@2.0.3';
import { mockProblems } from '../lib/mockData';

interface CheatInfo {
  submissionId: string;
  userId: string;
  userName: string;
  problemId: string;
  suspicionLevel: 'low' | 'medium' | 'high';
  reasons: string[];
  similarity?: number;
}

export function CheatDetectionPage() {
  const { user, getAllUsers } = useAuth();
  const { getAllSubmissions } = useSubmissions();
  const { addNotification } = useNotifications();
  const { addActivity } = useActivity();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProblem, setSelectedProblem] = useState<string | null>(null);
  const [warningDialog, setWarningDialog] = useState<CheatInfo | null>(null);
  const [warningMessage, setWarningMessage] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const allUsers = getAllUsers();
  const allSubmissions = getAllSubmissions();

  // Filter problems by category
  const filteredProblems = useMemo(() => {
    if (selectedCategory === 'all') {
      return mockProblems;
    }
    return mockProblems.filter(p => p.category === selectedCategory);
  }, [selectedCategory]);

  // Group problems by category
  const problemsByCategory = useMemo(() => {
    const grouped: Record<string, typeof mockProblems> = {};
    
    const problems = selectedCategory === 'all' ? mockProblems : filteredProblems;
    
    problems.forEach(problem => {
      if (!grouped[problem.category]) {
        grouped[problem.category] = [];
      }
      grouped[problem.category].push(problem);
    });
    
    return grouped;
  }, [selectedCategory, filteredProblems]);

  // Generate cheat detection data for a problem
  const generateCheatData = (problemId: string): CheatInfo[] => {
    const problemSubmissions = allSubmissions.filter(s => s.problemId === problemId);
    
    if (problemSubmissions.length === 0) return [];

    const cheatData: CheatInfo[] = [];
    
    // Random 20-30% of submissions as potential cheats
    const cheatCount = Math.max(1, Math.floor(problemSubmissions.length * (0.2 + Math.random() * 0.1)));
    const cheatIndices = new Set<number>();
    
    while (cheatIndices.size < Math.min(cheatCount, problemSubmissions.length)) {
      cheatIndices.add(Math.floor(Math.random() * problemSubmissions.length));
    }

    Array.from(cheatIndices).forEach(idx => {
      const sub = problemSubmissions[idx];
      const user = allUsers.find(u => u.id === sub.userId);
      
      const suspicionLevel: 'low' | 'medium' | 'high' = 
        Math.random() < 0.3 ? 'high' : Math.random() < 0.6 ? 'medium' : 'low';
      
      const possibleReasons = [
        'Code giống nhau đáng ngờ',
        'Thời gian nộp bài gần nhau',
        'Cấu trúc code tương tự',
        'Tên biến giống nhau',
        'Logic giải thuật giống nhau',
        'Phát hiện copy-paste',
        'IP address trùng nhau',
      ];

      const reasonCount = suspicionLevel === 'high' ? 3 : suspicionLevel === 'medium' ? 2 : 1;
      const reasons: string[] = [];
      const usedReasons = new Set<number>();
      
      while (reasons.length < reasonCount) {
        const idx = Math.floor(Math.random() * possibleReasons.length);
        if (!usedReasons.has(idx)) {
          reasons.push(possibleReasons[idx]);
          usedReasons.add(idx);
        }
      }

      cheatData.push({
        submissionId: sub.id,
        userId: sub.userId,
        userName: user?.name || 'Unknown User',
        problemId: problemId,
        suspicionLevel,
        reasons,
        similarity: Math.floor(70 + Math.random() * 25), // 70-95% similarity
      });
    });

    return cheatData.sort((a, b) => {
      const levelOrder = { high: 3, medium: 2, low: 1 };
      return levelOrder[b.suspicionLevel] - levelOrder[a.suspicionLevel];
    });
  };

  // Get statistics for a problem
  const getProblemStats = (problemId: string) => {
    const problemSubmissions = allSubmissions.filter(s => s.problemId === problemId);
    const cheatData = generateCheatData(problemId);
    const uniqueUsers = new Set(problemSubmissions.map(s => s.userId));

    return {
      totalSubmissions: problemSubmissions.length,
      uniqueUsers: uniqueUsers.size,
      suspiciousCount: cheatData.length,
      highRisk: cheatData.filter(c => c.suspicionLevel === 'high').length,
    };
  };

  // Handle sending warning
  const handleSendWarning = () => {
    if (!warningDialog || !warningMessage.trim()) {
      toast.error('Vui lòng nhập nội dung cảnh báo');
      return;
    }

    const problem = mockProblems.find(p => p.id === warningDialog.problemId);
    
    addNotification({
      userId: warningDialog.userId,
      type: 'warning',
      title: '⚠️ Cảnh báo gian lận',
      message: `Bài tập \"${problem?.title}\": ${warningMessage}`,
    });

    // Log activity
    if (user) {
      addActivity({
        userId: user.id,
        type: 'cheat_warning',
        description: `Gửi cảnh báo gian lận`,
        metadata: {
          problemId: warningDialog.problemId,
          problemTitle: problem?.title,
          targetUserId: warningDialog.userId,
          targetUserName: warningDialog.userName,
        },
      });
    }

    toast.success(`Đã gửi cảnh báo tới ${warningDialog.userName}`);
    setWarningDialog(null);
    setWarningMessage('');
  };

  const getSuspicionColor = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'high':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-orange-600 bg-orange-50';
      case 'low':
        return 'text-yellow-600 bg-yellow-50';
    }
  };

  const getSuspicionLabel = (level: 'low' | 'medium' | 'high') => {
    switch (level) {
      case 'high':
        return 'Cao';
      case 'medium':
        return 'Trung bình';
      case 'low':
        return 'Thấp';
    }
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    let totalSuspicious = 0;
    let highRisk = 0;
    
    filteredProblems.forEach(problem => {
      const stats = getProblemStats(problem.id);
      totalSuspicious += stats.suspiciousCount;
      highRisk += stats.highRisk;
    });

    return {
      totalProblems: filteredProblems.length,
      totalSubmissions: allSubmissions.length,
      totalSuspicious,
      highRisk,
    };
  }, [filteredProblems, allSubmissions, selectedCategory]);

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl mb-2">Không có quyền truy cập</h3>
          <p className="text-gray-600">Chỉ admin mới có thể xem trang này</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2>Phát hiện gian lận</h2>
        <p className="text-gray-600">Hệ thống giám sát và phát hiện gian lận trong bài tập</p>
      </div>

      {/* Overall Statistics */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Tổng bài tập</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{overallStats.totalProblems}</div>
              <Shield className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Bài nộp</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{overallStats.totalSubmissions}</div>
              <Users className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Nghi ngờ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{overallStats.totalSuspicious}</div>
              <AlertTriangle className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Mức độ cao</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{overallStats.highRisk}</div>
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Lọc bài tập
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                {PROBLEM_CATEGORIES.map(category => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {selectedCategory !== 'all' && (
              <Badge variant="secondary" className="px-3 py-1">
                {overallStats.totalProblems} bài tập
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Problems List */}
      <div className="space-y-4">
        {Object.keys(problemsByCategory).length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-gray-500">
                <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="mb-2">Không có bài tập nào</h3>
                <p className="text-sm">Thêm bài tập để bắt đầu giám sát gian lận</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          Object.keys(problemsByCategory).map(category => {
            const problems = problemsByCategory[category];
            const isExpanded = expandedCategories.has(category);
            
            // Calculate category stats
            let categorySuspicious = 0;
            let categoryHighRisk = 0;
            problems.forEach(problem => {
              const stats = getProblemStats(problem.id);
              categorySuspicious += stats.suspiciousCount;
              categoryHighRisk += stats.highRisk;
            });

            return (
              <Card key={category}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <CardTitle>{category}</CardTitle>
                        {categoryHighRisk > 0 && (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {categoryHighRisk} mức độ cao
                          </Badge>
                        )}
                        {categorySuspicious > 0 && categoryHighRisk === 0 && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {categorySuspicious} nghi ngờ
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-2">
                        {problems.length} bài tập
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleCategory(category)}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5" />
                      ) : (
                        <ChevronRight className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                
                {isExpanded && (
                  <CardContent>
                    {problems.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">
                        Không có bài tập nào trong danh mục này
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {problems.map(problem => {
                          const stats = getProblemStats(problem.id);
                          const cheatData = generateCheatData(problem.id);
                          const isProblemExpanded = selectedProblem === problem.id;

                          return (
                            <div key={problem.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h4 className="font-medium">{problem.title}</h4>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline">{problem.category}</Badge>
                                    <Badge 
                                      variant={
                                        problem.difficulty === 'easy' ? 'default' : 
                                        problem.difficulty === 'medium' ? 'secondary' : 
                                        'destructive'
                                      }
                                    >
                                      {problem.difficulty === 'easy' ? 'Dễ' : 
                                       problem.difficulty === 'medium' ? 'TB' : 'Khó'}
                                    </Badge>
                                  </div>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedProblem(isProblemExpanded ? null : problem.id)}
                                >
                                  <Eye className="w-4 h-4 mr-2" />
                                  {isProblemExpanded ? 'Thu gọn' : 'Xem chi tiết'}
                                </Button>
                              </div>

                              <div className="grid md:grid-cols-4 gap-4">
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4 text-gray-500" />
                                  <span className="text-sm">
                                    <span className="font-medium">{stats.uniqueUsers}</span> người dùng
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                                  <span className="text-sm">
                                    <span className="font-medium">{stats.totalSubmissions}</span> bài nộp
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                                  <span className="text-sm">
                                    <span className="font-medium">{stats.suspiciousCount}</span> nghi ngờ
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <XCircle className="w-4 h-4 text-red-500" />
                                  <span className="text-sm">
                                    <span className="font-medium">{stats.highRisk}</span> mức độ cao
                                  </span>
                                </div>
                              </div>

                              {/* Expanded View */}
                              {isProblemExpanded && (
                                <div className="border-t pt-4 mt-4 space-y-3">
                                  <h4 className="font-medium mb-3">Danh sách nghi ngờ gian lận</h4>
                                  
                                  {cheatData.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-4">
                                      Chưa phát hiện gian lận cho bài tập này
                                    </p>
                                  ) : (
                                    cheatData.map((cheat) => (
                                      <div
                                        key={cheat.submissionId}
                                        className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                                      >
                                        <div className="flex-1">
                                          <div className="flex items-center gap-3 mb-2">
                                            <div className="font-medium">{cheat.userName}</div>
                                            <Badge className={getSuspicionColor(cheat.suspicionLevel)}>
                                              {getSuspicionLabel(cheat.suspicionLevel)}
                                            </Badge>
                                            {cheat.similarity && (
                                              <span className="text-sm text-gray-500">
                                                Độ tương đồng: {cheat.similarity}%
                                              </span>
                                            )}
                                          </div>
                                          <div className="space-y-1">
                                            {cheat.reasons.map((reason, idx) => (
                                              <div key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                                                <AlertTriangle className="w-3 h-3 mt-0.5 text-orange-500 flex-shrink-0" />
                                                <span>{reason}</span>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => setWarningDialog(cheat)}
                                          className="ml-4"
                                        >
                                          <Send className="w-4 h-4 mr-2" />
                                          Gửi cảnh báo
                                        </Button>
                                      </div>
                                    ))
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Warning Dialog */}
      <Dialog open={!!warningDialog} onOpenChange={(open) => !open && setWarningDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi cảnh báo gian lận</DialogTitle>
            <DialogDescription>
              Gửi cảnh báo tới người dùng <strong>{warningDialog?.userName}</strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Bài tập</label>
              <div className="text-sm text-gray-600">
                {(() => {
                  const allProblems = [...mockProblems];
                  return allProblems.find(p => p.id === warningDialog?.problemId)?.title;
                })()}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Mức độ nghi ngờ</label>
              <Badge className={warningDialog ? getSuspicionColor(warningDialog.suspicionLevel) : ''}>
                {warningDialog && getSuspicionLabel(warningDialog.suspicionLevel)}
              </Badge>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Lý do nghi ngờ</label>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                {warningDialog?.reasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Nội dung cảnh báo</label>
              <Textarea
                placeholder="Nhập nội dung cảnh báo..."
                value={warningMessage}
                onChange={(e) => setWarningMessage(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setWarningDialog(null)}>
              Hủy
            </Button>
            <Button onClick={handleSendWarning}>
              <Send className="w-4 h-4 mr-2" />
              Gửi cảnh báo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}