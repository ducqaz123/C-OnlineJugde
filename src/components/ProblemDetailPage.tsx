import { useState } from 'react';
import { ArrowLeft, Play, Save, Clock, Database, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Problem, Submission } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { toast } from 'sonner@2.0.3';
import { CodeEditor } from './CodeEditor';
import { ResizablePanels } from './ResizablePanels';
import { ProblemSubmissionsViewRestricted } from './ProblemSubmissionsViewRestricted';
import { api, STATUS_LABEL } from '../lib/api';

interface ProblemDetailPageProps {
  problem: Problem;
  onBack: () => void;
}

export function ProblemDetailPage({ problem, onBack }: ProblemDetailPageProps) {
  const { user } = useAuth();
  const { addSubmission } = useSubmissions();
  const [code, setCode] = useState(`#include <iostream>
using namespace std;

int main() {
    // Viết code của bạn ở đây
    
    return 0;
}`);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<Submission | null>(null);

  const handleRun = async () => {
    if (!code.trim()) {
      toast.error('Vui lòng nhập code');
      return;
    }
    setIsRunning(true);
    toast.info('Đang biên dịch và chạy code...');

    try {
      const judged = await api.judge(code, problem);

      // Chỉ lưu vào lịch sử khi accepted (giữ nguyên hành vi cũ)
      if (judged.status === 'accepted') {
        addSubmission({
          problemId: problem.id,
          userId: user!.id,
          code,
          language: 'cpp',
          status: judged.status,
          score: judged.score,
          executionTime: judged.executionTime,
          memory: 0,
          testResults: judged.testResults,
        }, problem.title);
      }

      setResults({
        id: 'sub' + Date.now(),
        problemId: problem.id,
        userId: user!.id,
        code,
        language: 'cpp',
        status: judged.status,
        score: judged.score,
        executionTime: judged.executionTime,
        memory: 0,
        submittedAt: new Date().toISOString(),
        testResults: judged.testResults,
      });

      if (judged.status === 'accepted') {
        toast.success('Accepted! Chúc mừng bạn đã giải đúng!');
      } else if (judged.status === 'compile_error') {
        toast.error('Lỗi biên dịch. Hãy kiểm tra lại code!');
      } else {
        toast.error(`${STATUS_LABEL[judged.status]}. ${judged.message}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không chạy được code');
    } finally {
      setIsRunning(false);
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại
        </Button>
      </div>

      <Tabs defaultValue="solve" className="space-y-6">
        <TabsList>
          <TabsTrigger value="solve">Làm bài</TabsTrigger>
          <TabsTrigger value="submissions">Bài nộp</TabsTrigger>
        </TabsList>

        <TabsContent value="solve">
          <ResizablePanels
            defaultLeftWidth={40}
            minLeftWidth={25}
            maxLeftWidth={60}
            leftPanel={
              <div className="space-y-4 pr-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle>{problem.title}</CardTitle>
                        <div className="flex items-center gap-3">
                          <Badge className={getDifficultyColor(problem.difficulty)}>
                            {getDifficultyText(problem.difficulty)}
                          </Badge>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{problem.timeLimit}s</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Database className="w-4 h-4" />
                            <span>{problem.memoryLimit}MB</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none">
                      <div className="whitespace-pre-wrap">{problem.description}</div>
                    </div>

                    <div className="mt-6">
                      <h4 className="mb-3">Thẻ</h4>
                      <div className="flex flex-wrap gap-2">
                        {problem.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Test Cases</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {problem.testCases.filter(tc => !tc.isHidden).map((tc, idx) => (
                        <div key={tc.id} className="p-3 bg-gray-50 rounded-lg">
                          <h4 className="mb-2">Test case {idx + 1}</h4>
                          <div className="space-y-2 text-sm">
                            <div>
                              <span className="text-gray-600">Input:</span>
                              <pre className="mt-1 p-2 bg-white rounded border">{tc.input}</pre>
                            </div>
                            <div>
                              <span className="text-gray-600">Expected Output:</span>
                              <pre className="mt-1 p-2 bg-white rounded border">{tc.expectedOutput}</pre>
                            </div>
                          </div>
                        </div>
                      ))}
                      {problem.testCases.filter(tc => tc.isHidden).length > 0 && (
                        <p className="text-sm text-gray-600">
                          + {problem.testCases.filter(tc => tc.isHidden).length} test case ẩn
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            }
            rightPanel={
              <div className="space-y-4 pl-2">
                <Card className="h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Code Editor</CardTitle>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Save className="w-4 h-4 mr-2" />
                          Lưu
                        </Button>
                        <Button 
                          onClick={handleRun}
                          disabled={isRunning}
                          size="sm"
                        >
                          <Play className="w-4 h-4 mr-2" />
                          {isRunning ? 'Đang chạy...' : 'Chạy code'}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CodeEditor
                      value={code}
                      onChange={setCode}
                    />

                    {results && (
                      <div className="mt-4">
                        <Tabs defaultValue="results">
                          <TabsList>
                            <TabsTrigger value="results">Kết quả</TabsTrigger>
                            <TabsTrigger value="details">Chi tiết</TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="results" className="space-y-3">
                            <div className={`p-4 rounded-lg ${
                              results.status === 'accepted' 
                                ? 'bg-green-50 border border-green-200' 
                                : 'bg-red-50 border border-red-200'
                            }`}>
                              <div className="flex items-center justify-between mb-2">
                                <h4 className={
                                  results.status === 'accepted' ? 'text-green-700' : 'text-red-700'
                                }>
                                  {STATUS_LABEL[results.status as keyof typeof STATUS_LABEL] ?? results.status}
                                </h4>
                                <Badge variant={results.status === 'accepted' ? 'default' : 'destructive'}>
                                  {results.score}%
                                </Badge>
                              </div>
                              <div className="flex gap-4 text-sm text-gray-700">
                                <span>⏱️ {results.executionTime?.toFixed(3)}s</span>
                                <span>💾 {results.memory?.toFixed(1)}MB</span>
                              </div>
                            </div>
                          </TabsContent>

                          <TabsContent value="details" className="space-y-2">
                            {results.testResults?.map((result, idx) => (
                              <div
                                key={result.testCaseId}
                                className={`p-3 rounded-lg border ${
                                  result.passed
                                    ? 'bg-green-50 border-green-200'
                                    : 'bg-red-50 border-red-200'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-sm">Test case {idx + 1}</span>
                                  <Badge variant={result.passed ? 'default' : 'destructive'} className="text-xs">
                                    {result.passed ? 'Passed' : 'Failed'}
                                  </Badge>
                                </div>
                                <div className="text-xs text-gray-600 mt-1">
                                  {result.executionTime.toFixed(3)}s / {result.memory.toFixed(1)}MB
                                </div>
                              </div>
                            ))}
                          </TabsContent>
                        </Tabs>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            }
          />
        </TabsContent>

        <TabsContent value="submissions">
          <ProblemSubmissionsViewRestricted problemId={problem.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}