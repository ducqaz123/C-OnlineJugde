import { useState, useMemo } from 'react';
import { ArrowLeft, Play, Clock, Award, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { toast } from 'sonner';
import { CodeEditor } from './CodeEditor';
import { ResizablePanels } from './ResizablePanels';
import { useAuth } from '../contexts/AuthContext';
import { useContests } from '../contexts/ContestsContext';
import { Problem, Contest } from '../types';
import { api } from '../lib/api';

interface ContestProblemPageProps {
  problem: Problem;
  contest: Contest;
  onBack: () => void;
}

export function ContestProblemPage({ problem, contest, onBack }: ContestProblemPageProps) {
  const { user } = useAuth();
  const { submitToContest, getContestSubmissions } = useContests();
  const [code, setCode] = useState(`#include <iostream>
using namespace std;

int main() {
    // Your code here
    
    return 0;
}`);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userSubmissions = useMemo(() => {
    if (!user) return [];
    return getContestSubmissions(contest.id, user.id)
      .filter(s => s.problemId === problem.id)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  }, [contest.id, problem.id, user, getContestSubmissions]);

  const bestSubmission = useMemo(() => {
    return userSubmissions.reduce((best, current) => {
      if (!best || current.score > best.score) return current;
      return best;
    }, userSubmissions[0]);
  }, [userSubmissions]);

  const handleSubmit = async () => {
    if (!user) return;

    if (!code.trim()) {
      toast.error('Vui lòng nhập code');
      return;
    }

    setIsSubmitting(true);

    try {
      const judged = await api.judge(code, problem);

      // Chỉ lưu bài nộp khi accepted (giữ nguyên hành vi cũ)
      if (judged.status === 'accepted') {
        submitToContest({
          contestId: contest.id,
          problemId: problem.id,
          userId: user.id,
          code,
          language: 'C++',
          status: judged.status,
          score: judged.score,
          executionTime: Math.round(judged.executionTime * 1000), // trang này dùng mili giây
          memory: 0,
          testResults: judged.testResults,
        });
        toast.success('Chúc mừng! Code của bạn đã AC!');
      } else if (judged.status === 'compile_error') {
        toast.error('Lỗi biên dịch. Hãy kiểm tra lại code!');
      } else {
        toast.error(`Chưa đúng. Điểm: ${judged.score}/100`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không chạy được code');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2>{problem.title}</h2>
            <Badge
              className={
                problem.difficulty === 'easy'
                  ? 'bg-green-100 text-green-700'
                  : problem.difficulty === 'medium'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }
            >
              {problem.difficulty === 'easy' ? 'Dễ' : problem.difficulty === 'medium' ? 'Trung bình' : 'Khó'}
            </Badge>
            <Badge variant="outline">{problem.category}</Badge>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Contest: {contest.title}
          </p>
        </div>
        {bestSubmission && (
          <div className="text-right">
            <p className="text-sm text-gray-600">Điểm cao nhất</p>
            <div className="flex items-center gap-2 mt-1">
              {bestSubmission.status === 'accepted' ? (
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
              <span className="text-xl">{bestSubmission.score}/100</span>
            </div>
          </div>
        )}
      </div>

      <ResizablePanels
        defaultLeftWidth={40}
        minLeftWidth={25}
        maxLeftWidth={60}
        leftPanel={
          <div className="pr-2">
            <Card className="h-[calc(100vh-250px)] overflow-hidden flex flex-col">
              <Tabs defaultValue="description" className="flex-1 flex flex-col">
                <TabsList className="mx-6 mt-4">
                  <TabsTrigger value="description">Đề bài</TabsTrigger>
                  <TabsTrigger value="submissions">
                    Bài nộp ({userSubmissions.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="flex-1 overflow-y-auto px-6 pb-6">
                  <div className="prose prose-sm max-w-none">
                    <div className="mb-4">
                      <h3>Mô tả</h3>
                      <div className="whitespace-pre-wrap">{problem.description}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-sm text-gray-600">Giới hạn thời gian</p>
                        <p className="mt-1">{problem.timeLimit}s</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Giới hạn bộ nhớ</p>
                        <p className="mt-1">{problem.memoryLimit}MB</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h3>Test cases mẫu</h3>
                      {problem.testCases.filter(tc => !tc.isHidden).map((tc, idx) => (
                        <div key={tc.id} className="mb-4 border rounded-lg p-4">
                          <p className="mb-2">Ví dụ {idx + 1}</p>
                          <div className="space-y-2">
                            <div>
                              <p className="text-sm text-gray-600">Input:</p>
                              <pre className="bg-gray-900 text-gray-100 p-3 rounded mt-1 text-sm">
                                {tc.input.replace(/\\n/g, '\n')}
                              </pre>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Output:</p>
                              <pre className="bg-gray-900 text-gray-100 p-3 rounded mt-1 text-sm">
                                {tc.expectedOutput}
                              </pre>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="submissions" className="flex-1 overflow-y-auto px-6 pb-6">
                  {userSubmissions.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <p>Bạn chưa nộp bài này</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {userSubmissions.map((submission) => (
                        <div
                          key={submission.id}
                          className="border rounded-lg p-4"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {submission.status === 'accepted' ? (
                                <CheckCircle2 className="w-5 h-5 text-green-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
                              <span>
                                {submission.status === 'accepted' ? 'Accepted' : 'Wrong Answer'}
                              </span>
                            </div>
                            <Badge>{submission.score}/100</Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {new Date(submission.submittedAt).toLocaleTimeString('vi-VN')}
                            </span>
                            <span>{submission.executionTime}ms</span>
                            <span>{submission.memory}KB</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        }
        rightPanel={
          <div className="pl-2">
            <Card className="h-[calc(100vh-250px)] overflow-hidden flex flex-col">
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3>Code Editor</h3>
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    {isSubmitting ? 'Đang chấm...' : 'Nộp bài'}
                  </Button>
                </div>
                <div className="flex-1">
                  <CodeEditor
                    value={code}
                    onChange={setCode}
                    language="cpp"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        }
      />
    </div>
  );
}