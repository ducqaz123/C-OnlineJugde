import { useState } from 'react';
import { ChevronDown, ChevronUp, Code, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';
import { User, Problem } from '../types';
import { ContestSubmission } from '../contexts/ContestsContext';

interface StudentContestProgressProps {
  student: User;
  contestProblems: Problem[];
  submissions: ContestSubmission[];
  isActive: boolean;
  currentTime: Date;
}

export function StudentContestProgress({ 
  student, 
  contestProblems, 
  submissions,
  isActive,
  currentTime 
}: StudentContestProgressProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const solvedProblems = new Set(
    submissions
      .filter(s => s.status === 'accepted')
      .map(s => s.problemId)
  );
  
  const attemptedProblems = new Set(
    submissions.map(s => s.problemId)
  );

  const progress = contestProblems.length > 0
    ? Math.round((solvedProblems.size / contestProblems.length) * 100)
    : 0;

  const lastSubmission = submissions.length > 0
    ? submissions.sort((a, b) => 
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      )[0]
    : null;

  const getStatusBadge = (status: string) => {
    const variants = {
      'accepted': { label: 'AC', className: 'bg-green-100 text-green-700' },
      'wrong_answer': { label: 'WA', className: 'bg-red-100 text-red-700' },
      'time_limit': { label: 'TLE', className: 'bg-orange-100 text-orange-700' },
      'runtime_error': { label: 'RE', className: 'bg-purple-100 text-purple-700' },
      'compile_error': { label: 'CE', className: 'bg-gray-100 text-gray-700' },
    };
    const config = variants[status as keyof typeof variants] || { label: status, className: 'bg-gray-100 text-gray-600' };
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <Card className="border-2">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Avatar className="w-12 h-12">
            <AvatarFallback>
              {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="font-medium truncate">{student.name}</p>
              {isActive && (
                <Badge className="bg-green-100 text-green-700">
                  Đang làm bài
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-600">{student.email}</p>
          </div>

          <div className="text-right space-y-1">
            <p className="text-sm">
              <span className="text-green-600 font-medium">{solvedProblems.size}</span>
              <span className="text-gray-400 mx-1">/</span>
              <span className="text-gray-600">{contestProblems.length}</span>
              <span className="text-gray-500 ml-1">bài</span>
            </p>
            <p className="text-xs text-gray-500">
              {submissions.length} lần nộp
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
            <span>Tiến độ</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Problem Status */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {contestProblems.map((problem, idx) => {
            const isSolved = solvedProblems.has(problem.id);
            const isAttempted = attemptedProblems.has(problem.id);
            
            return (
              <div
                key={problem.id}
                className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium ${
                  isSolved
                    ? 'bg-green-100 text-green-700 border-2 border-green-300'
                    : isAttempted
                    ? 'bg-red-100 text-red-700 border-2 border-red-300'
                    : 'bg-gray-100 text-gray-400 border-2 border-gray-200'
                }`}
                title={`${problem.title}: ${isSolved ? 'Đã AC' : isAttempted ? 'Chưa AC' : 'Chưa làm'}`}
              >
                {isSolved ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
            );
          })}
        </div>

        {/* Last Activity */}
        {lastSubmission && (
          <div className="mt-3 pt-3 border-t text-xs text-gray-500">
            <Clock className="w-3 h-3 inline mr-1" />
            Nộp bài gần nhất:{' '}
            {new Date(lastSubmission.submittedAt).toLocaleString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>
        )}

        {/* Expanded Details */}
        {isExpanded && submissions.length > 0 && (
          <div className="mt-3 pt-3 border-t space-y-2">
            <p className="text-sm font-medium">Chi tiết submissions</p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {submissions
                .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
                .slice(0, 10)
                .map((submission) => {
                  const problem = contestProblems.find(p => p.id === submission.problemId);
                  return (
                    <div
                      key={submission.id}
                      className="flex items-center gap-2 p-2 bg-gray-50 rounded text-xs"
                    >
                      <Code className="w-3 h-3 text-gray-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="truncate">{problem?.title || 'Unknown'}</p>
                        <p className="text-gray-500">
                          {new Date(submission.submittedAt).toLocaleTimeString('vi-VN')}
                        </p>
                      </div>
                      {getStatusBadge(submission.status)}
                      <span className="text-gray-500">{submission.score} điểm</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
