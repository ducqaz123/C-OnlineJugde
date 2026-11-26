import { useState, useMemo } from 'react';
import { Shield, AlertTriangle, Users, CheckCircle2, XCircle, Filter, Send, Eye, ChevronDown, ChevronRight, BookOpen, Trophy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Textarea } from './ui/textarea';
import { useAuth } from '../contexts/AuthContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useNotifications } from '../contexts/NotificationContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { useProblems } from '../contexts/ProblemsContext';
import { useContests } from '../contexts/ContestsContext';
import { PROBLEM_CATEGORIES } from '../lib/constants';
import { toast } from 'sonner@2.0.3';
import { Problem } from '../types';

interface CheatInfo {
  submissionId: string;
  userId: string;
  userName: string;
  problemId: string;
  suspicionLevel: 'low' | 'medium' | 'high';
  reasons: string[];
  similarity?: number;
}

export function CheatDetectionTeacherPage() {
  const { user, getAllUsers } = useAuth();
  const { getAllSubmissions } = useSubmissions();
  const { addNotification } = useNotifications();
  const { organizations } = useOrganizations();
  const { problems } = useProblems();
  const { contests, contestSubmissions } = useContests();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSourceType, setSelectedSourceType] = useState<'all' | 'regular' | 'contest'>('all');
  const [selectedProblem, setSelectedProblem] = useState<string | null>(null);
  const [warningDialog, setWarningDialog] = useState<CheatInfo | null>(null);
  const [warningMessage, setWarningMessage] = useState('');
  const [expandedOrgs, setExpandedOrgs] = useState<Set<string>>(new Set());

  const allUsers = getAllUsers();
  const allSubmissions = getAllSubmissions();

  // Get teacher's organizations
  const myOrgs = useMemo(() => {
    if (!user || user.role !== 'teacher') return [];
    return organizations.filter(org => org.teacherId === user.id);
  }, [user, organizations]);

  // Get all problems for an organization (including contest problems)
  const getOrgProblems = (orgId: string): Array<Problem & { source: 'regular' | 'contest', contestTitle?: string }> => {
    const result: Array<Problem & { source: 'regular' | 'contest', contestTitle?: string }> = [];
    
    // Regular problems
    const regularProblems = problems.filter(p => p.organizationId === orgId);
    regularProblems.forEach(p => {
      result.push({ ...p, source: 'regular' });
    });
    
    // Contest problems
    const orgContests = contests.filter(c => c.organizationId === orgId);
    orgContests.forEach(contest => {
      if (contest.customProblems && contest.customProblems.length > 0) {
        contest.customProblems.forEach(p => {
          result.push({ ...p, source: 'contest', contestTitle: contest.title });
        });
      } else {
        // Fallback to problemIds
        contest.problemIds.forEach(problemId => {
          const problem = problems.find(p => p.id === problemId);
          if (problem) {
            result.push({ ...problem, source: 'contest', contestTitle: contest.title });
          }
        });
      }
    });
    
    return result;
  };

  // Filter problems by category
  const filterProblemsByCategory = (orgProblems: Array<Problem & { source: 'regular' | 'contest', contestTitle?: string }>) => {
    if (selectedCategory === 'all') {
      return orgProblems;
    }
    return orgProblems.filter(p => p.category === selectedCategory);
  };

  // Filter problems by source type
  const filterProblemsBySourceType = (orgProblems: Array<Problem & { source: 'regular' | 'contest', contestTitle?: string }>) => {
    if (selectedSourceType === 'all') {
      return orgProblems;
    }
    return orgProblems.filter(p => p.source === selectedSourceType);
  };

  // Generate cheat detection data for a problem
  const generateCheatData = (problemId: string, orgId: string, problemSource: 'regular' | 'contest'): CheatInfo[] => {
    const org = organizations.find(o => o.id === orgId);
    if (!org) return [];

    // Check submissions based on problem source
    let problemSubmissions;
    if (problemSource === 'contest') {
      // For contest problems, check contestSubmissions
      problemSubmissions = contestSubmissions.filter(
        s => s.problemId === problemId && org.studentIds.includes(s.userId)
      );
    } else {
      // For regular problems, check allSubmissions
      problemSubmissions = allSubmissions.filter(
        s => s.problemId === problemId && org.studentIds.includes(s.userId)
      );
    }
    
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
  const getProblemStats = (problemId: string, orgId: string, problemSource: 'regular' | 'contest') => {
    const org = organizations.find(o => o.id === orgId);
    if (!org) return { totalSubmissions: 0, uniqueUsers: 0, suspiciousCount: 0, highRisk: 0 };

    // Check submissions based on problem source
    let problemSubmissions;
    if (problemSource === 'contest') {
      problemSubmissions = contestSubmissions.filter(
        s => s.problemId === problemId && org.studentIds.includes(s.userId)
      );
    } else {
      problemSubmissions = allSubmissions.filter(
        s => s.problemId === problemId && org.studentIds.includes(s.userId)
      );
    }
    
    const cheatData = generateCheatData(problemId, orgId, problemSource);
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

    const allProblems = [...problems];
    contests.forEach(contest => {
      if (contest.customProblems) {
        allProblems.push(...contest.customProblems);
      }
    });
    
    const problem = allProblems.find(p => p.id === warningDialog.problemId);
    
    addNotification({
      userId: warningDialog.userId,
      type: 'warning',
      title: '⚠️ Cảnh báo gian lận',
      message: `Bài tập "${problem?.title}": ${warningMessage}`,
    });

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

  const toggleOrg = (orgId: string) => {
    const newExpanded = new Set(expandedOrgs);
    if (newExpanded.has(orgId)) {
      newExpanded.delete(orgId);
    } else {
      newExpanded.add(orgId);
    }
    setExpandedOrgs(newExpanded);
  };

  // Calculate overall statistics
  const overallStats = useMemo(() => {
    let totalProblems = 0;
    let totalSubmissions = 0;
    let totalSuspicious = 0;
    let highRisk = 0;
    
    myOrgs.forEach(org => {
      const orgProblems = getOrgProblems(org.id);
      const filtered = filterProblemsByCategory(orgProblems);
      totalProblems += filtered.length;
      
      filtered.forEach(problem => {
        const stats = getProblemStats(problem.id, org.id, problem.source);
        totalSubmissions += stats.totalSubmissions;
        totalSuspicious += stats.suspiciousCount;
        highRisk += stats.highRisk;
      });
    });

    return {
      totalProblems,
      totalSubmissions,
      totalSuspicious,
      highRisk,
    };
  }, [myOrgs, allSubmissions, contestSubmissions, selectedCategory, selectedSourceType]);

  if (user?.role !== 'teacher') {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className="text-xl mb-2">Không có quyền truy cập</h3>
          <p className="text-gray-600">Chỉ giáo viên mới có thể xem trang này</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2>Phát hiện gian lận</h2>
        <p className="text-gray-600">Giám sát và phát hiện gian lận trong các tổ chức của bạn</p>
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

          <div className="flex gap-4 mt-4">
            <Select value={selectedSourceType} onValueChange={setSelectedSourceType}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Chọn nguồn" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả nguồn</SelectItem>
                <SelectItem value="regular">Bài tập thường</SelectItem>
                <SelectItem value="contest">Bài tập cuộc thi</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Organizations List */}
      <div className="space-y-4">
        {myOrgs.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center text-gray-500">
                <Shield className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="mb-2">Không có tổ chức nào</h3>
                <p className="text-sm">Tạo tổ chức để bắt đầu giám sát gian lận</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          myOrgs.map(org => {
            const orgProblems = getOrgProblems(org.id);
            let filteredProblems = filterProblemsByCategory(orgProblems);
            filteredProblems = filterProblemsBySourceType(filteredProblems);
            const isExpanded = expandedOrgs.has(org.id);
            
            // Calculate org stats
            let orgSuspicious = 0;
            let orgHighRisk = 0;
            let orgTotalSubmissions = 0;
            filteredProblems.forEach(problem => {
              const stats = getProblemStats(problem.id, org.id, problem.source);
              orgSuspicious += stats.suspiciousCount;
              orgHighRisk += stats.highRisk;
              orgTotalSubmissions += stats.totalSubmissions;
            });

            return (
              <Card key={org.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <CardTitle>{org.name}</CardTitle>
                        {orgHighRisk > 0 && (
                          <Badge variant="destructive" className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {orgHighRisk} mức độ cao
                          </Badge>
                        )}
                        {orgSuspicious > 0 && orgHighRisk === 0 && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            {orgSuspicious} nghi ngờ
                          </Badge>
                        )}
                      </div>
                      <CardDescription className="mt-2">
                        {org.studentIds.length} học sinh • {filteredProblems.length} bài tập • {orgTotalSubmissions} bài nộp
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleOrg(org.id)}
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
                    {filteredProblems.length === 0 ? (
                      <p className="text-center text-gray-500 py-8">
                        Không có bài tập nào trong tổ chức này
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {filteredProblems.map(problem => {
                          const stats = getProblemStats(problem.id, org.id, problem.source);
                          const cheatData = generateCheatData(problem.id, org.id, problem.source);
                          const isProblemExpanded = selectedProblem === problem.id;

                          return (
                            <div key={problem.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h4 className="font-medium">{problem.title}</h4>
                                    {problem.source === 'contest' && (
                                      <Badge variant="outline" className="flex items-center gap-1">
                                        <Trophy className="w-3 h-3" />
                                        {problem.contestTitle}
                                      </Badge>
                                    )}
                                    {problem.source === 'regular' && (
                                      <Badge variant="outline" className="flex items-center gap-1">
                                        <BookOpen className="w-3 h-3" />
                                        Bài tập thường
                                      </Badge>
                                    )}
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
                  const allProblems = [...problems];
                  contests.forEach(contest => {
                    if (contest.customProblems) {
                      allProblems.push(...contest.customProblems);
                    }
                  });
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