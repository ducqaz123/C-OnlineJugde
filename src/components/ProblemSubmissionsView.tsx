import { useState } from 'react';
import { Eye, Code, Clock, User } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Submission } from '../types';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useAuth } from '../contexts/AuthContext';
import { CodeEditor } from './CodeEditor';

interface ProblemSubmissionsViewProps {
  problemId: string;
}

export function ProblemSubmissionsView({ problemId }: ProblemSubmissionsViewProps) {
  const { getSubmissionsByProblem } = useSubmissions();
  const { getAllUsers } = useAuth();
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  
  const submissions = getSubmissionsByProblem(problemId);
  const users = getAllUsers();

  const getUserName = (userId: string) => {
    const user = users.find(u => u.id === userId);
    return user?.name || 'Unknown User';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-700';
      case 'wrong_answer':
        return 'bg-red-100 text-red-700';
      case 'time_limit':
        return 'bg-orange-100 text-orange-700';
      case 'runtime_error':
        return 'bg-red-100 text-red-700';
      case 'compile_error':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-blue-100 text-blue-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'Accepted';
      case 'wrong_answer':
        return 'Wrong Answer';
      case 'time_limit':
        return 'Time Limit';
      case 'runtime_error':
        return 'Runtime Error';
      case 'compile_error':
        return 'Compile Error';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Danh sách bài nộp</CardTitle>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Code className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Chưa có ai nộp bài cho bài tập này</p>
              <p className="text-sm mt-1">Danh sách sẽ hiển thị khi có người nộp bài trong phiên này</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Người dùng</TableHead>
                    <TableHead>Kết quả</TableHead>
                    <TableHead>Điểm</TableHead>
                    <TableHead>Thời gian chạy</TableHead>
                    <TableHead>Bộ nhớ</TableHead>
                    <TableHead>Thời gian nộp</TableHead>
                    <TableHead className="text-right">Hành động</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span>{getUserName(submission.userId)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(submission.status)}>
                          {getStatusText(submission.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={
                          submission.score === 100 
                            ? 'text-green-600' 
                            : submission.score >= 70 
                            ? 'text-yellow-600' 
                            : 'text-red-600'
                        }>
                          {submission.score}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Clock className="w-3 h-3" />
                          {submission.executionTime?.toFixed(3)}s
                        </div>
                      </TableCell>
                      <TableCell>
                        {submission.memory?.toFixed(1)}MB
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {formatDate(submission.submittedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSubmission(submission)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Xem code
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code View Dialog */}
      <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Code của {selectedSubmission && getUserName(selectedSubmission.userId)}</DialogTitle>
            <DialogDescription>
              Nộp lúc: {selectedSubmission && formatDate(selectedSubmission.submittedAt)}
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Badge className={getStatusColor(selectedSubmission.status)}>
                  {getStatusText(selectedSubmission.status)}
                </Badge>
                <span className="text-sm text-gray-600">
                  Điểm: <span className={
                    selectedSubmission.score === 100 
                      ? 'text-green-600' 
                      : selectedSubmission.score >= 70 
                      ? 'text-yellow-600' 
                      : 'text-red-600'
                  }>{selectedSubmission.score}%</span>
                </span>
                <span className="text-sm text-gray-600">
                  ⏱️ {selectedSubmission.executionTime?.toFixed(3)}s
                </span>
                <span className="text-sm text-gray-600">
                  💾 {selectedSubmission.memory?.toFixed(1)}MB
                </span>
              </div>

              <div className="border rounded-lg overflow-hidden">
                <CodeEditor
                  value={selectedSubmission.code}
                  onChange={() => {}}
                  readOnly
                />
              </div>

              {selectedSubmission.testResults && selectedSubmission.testResults.length > 0 && (
                <div className="space-y-2">
                  <h4>Chi tiết test cases:</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedSubmission.testResults.map((result, idx) => (
                      <div
                        key={result.testCaseId}
                        className={`p-3 rounded-lg border text-sm ${
                          result.passed
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span>Test case {idx + 1}</span>
                          <Badge variant={result.passed ? 'default' : 'destructive'} className="text-xs">
                            {result.passed ? 'Passed' : 'Failed'}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600">
                          {result.executionTime.toFixed(3)}s / {result.memory.toFixed(1)}MB
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
