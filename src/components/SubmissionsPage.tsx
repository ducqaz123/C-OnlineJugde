import { useState, useMemo } from 'react';
import { Clock, Code, CheckCircle2, XCircle, AlertCircle, Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useAuth } from '../contexts/AuthContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useProblems } from '../contexts/ProblemsContext';
import { Submission } from '../types';

export function SubmissionsPage() {
  const { user } = useAuth();
  const { submissions } = useSubmissions();
  const { problems } = useProblems();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);

  // Filter submissions for current user
  const userSubmissions = submissions.filter(s => s.userId === user?.id);

  // Apply filters
  const filteredSubmissions = useMemo(() => {
    return userSubmissions.filter(sub => {
      const problem = problems.find(p => p.id === sub.problemId);
      const matchesSearch = !searchQuery || 
        problem?.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [userSubmissions, problems, searchQuery, statusFilter]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = userSubmissions.length;
    const accepted = userSubmissions.filter(s => s.status === 'accepted').length;
    const uniqueSolved = new Set(
      userSubmissions
        .filter(s => s.status === 'accepted')
        .map(s => s.problemId)
    ).size;

    return {
      total,
      accepted,
      uniqueSolved,
      accuracy: total > 0 ? Math.round((accepted / total) * 100) : 0,
    };
  }, [userSubmissions]);

  const getStatusBadge = (status: Submission['status']) => {
    const variants = {
      accepted: { variant: 'default' as const, label: 'Chấp nhận', icon: CheckCircle2, color: 'text-green-600' },
      wrong_answer: { variant: 'destructive' as const, label: 'Sai', icon: XCircle, color: 'text-red-600' },
      time_limit: { variant: 'secondary' as const, label: 'Quá thời gian', icon: Clock, color: 'text-orange-600' },
      runtime_error: { variant: 'destructive' as const, label: 'Lỗi runtime', icon: AlertCircle, color: 'text-red-600' },
      compile_error: { variant: 'destructive' as const, label: 'Lỗi biên dịch', icon: AlertCircle, color: 'text-red-600' },
      pending: { variant: 'secondary' as const, label: 'Đang chờ', icon: Clock, color: 'text-gray-600' },
      running: { variant: 'secondary' as const, label: 'Đang chạy', icon: Clock, color: 'text-blue-600' },
    };

    const config = variants[status];
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} ngày trước`;
    if (hours > 0) return `${hours} giờ trước`;
    if (minutes > 0) return `${minutes} phút trước`;
    return 'Vừa xong';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2">Bài nộp của tôi</h1>
        <p className="text-gray-600">Xem lại lịch sử các bài đã nộp</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tổng bài nộp</p>
                <p className="text-2xl mt-1">{stats.total}</p>
              </div>
              <Code className="w-8 h-8 text-indigo-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Đã AC</p>
                <p className="text-2xl mt-1">{stats.accepted}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Bài đã giải</p>
                <p className="text-2xl mt-1">{stats.uniqueSolved}</p>
              </div>
              <CheckCircle2 className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Độ chính xác</p>
                <p className="text-2xl mt-1">{stats.accuracy}%</p>
              </div>
              <AlertCircle className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm theo tên bài..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="accepted">Chấp nhận</SelectItem>
                <SelectItem value="wrong_answer">Sai</SelectItem>
                <SelectItem value="time_limit">Quá thời gian</SelectItem>
                <SelectItem value="runtime_error">Lỗi runtime</SelectItem>
                <SelectItem value="compile_error">Lỗi biên dịch</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Submissions List */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử nộp bài ({filteredSubmissions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredSubmissions.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              {userSubmissions.length === 0 ? (
                <>
                  <Code className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Bạn chưa nộp bài nào</p>
                </>
              ) : (
                <p>Không tìm thấy bài nộp nào phù hợp</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSubmissions.map((submission) => {
                const problem = problems.find(p => p.id === submission.problemId);
                
                return (
                  <div
                    key={submission.id}
                    onClick={() => setSelectedSubmission(submission)}
                    className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="truncate">{problem?.title || 'Unknown Problem'}</h3>
                          {getStatusBadge(submission.status)}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDate(submission.submittedAt)}
                          </span>
                          <span>Ngôn ngữ: {submission.language}</span>
                          {submission.score !== undefined && (
                            <span>Điểm: {submission.score}/100</span>
                          )}
                          {submission.executionTime && (
                            <span>Thời gian: {submission.executionTime}ms</span>
                          )}
                          {submission.memory && (
                            <span>Bộ nhớ: {submission.memory}KB</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submission Detail Dialog */}
      <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chi tiết bài nộp</DialogTitle>
          </DialogHeader>
          {selectedSubmission && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3>{problems.find(p => p.id === selectedSubmission.problemId)?.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Nộp lúc: {new Date(selectedSubmission.submittedAt).toLocaleString('vi-VN')}
                  </p>
                </div>
                {getStatusBadge(selectedSubmission.status)}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Điểm số</p>
                  <p className="text-lg mt-1">{selectedSubmission.score}/100</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Thời gian</p>
                  <p className="text-lg mt-1">{selectedSubmission.executionTime || 0}ms</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Bộ nhớ</p>
                  <p className="text-lg mt-1">{selectedSubmission.memory || 0}KB</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">Ngôn ngữ</p>
                  <p className="text-lg mt-1">{selectedSubmission.language}</p>
                </div>
              </div>

              <div>
                <h4 className="mb-2">Code đã nộp</h4>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                  <code>{selectedSubmission.code}</code>
                </pre>
              </div>

              {selectedSubmission.testResults && selectedSubmission.testResults.length > 0 && (
                <div>
                  <h4 className="mb-2">Kết quả test cases</h4>
                  <div className="space-y-2">
                    {selectedSubmission.testResults.map((result, idx) => (
                      <div
                        key={result.testCaseId}
                        className={`border rounded-lg p-3 ${
                          result.passed ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="flex items-center gap-2">
                            {result.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-green-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-600" />
                            )}
                            Test case #{idx + 1}
                          </span>
                          <span className="text-sm text-gray-600">
                            {result.executionTime}ms | {result.memory}KB
                          </span>
                        </div>
                        {result.error && (
                          <p className="text-sm text-red-600 mt-2">Lỗi: {result.error}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
