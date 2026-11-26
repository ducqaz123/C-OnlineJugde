import { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Code, Award, Lock, Play } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Separator } from './ui/separator';
import { useProblems } from '../contexts/ProblemsContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useAuth } from '../contexts/AuthContext';
import { useLearningProgress } from '../contexts/LearningProgressContext';
import { Problem } from '../types';
import { LearningPathData } from '../lib/learningPathsData';

interface LearningPathDetailPageProps {
  path: LearningPathData;
  onBack: () => void;
  onSelectProblem: (problem: Problem) => void;
}

export function LearningPathDetailPage({ path, onBack, onSelectProblem }: LearningPathDetailPageProps) {
  const { problems } = useProblems();
  const { submissions } = useSubmissions();
  const { user } = useAuth();
  const { isTheoryCompleted, markTheoryComplete } = useLearningProgress();
  const [activeTab, setActiveTab] = useState('theory');

  // Get theory completion status from context
  const theoryCompleted = isTheoryCompleted(path.id);

  // Filter problems by category
  const pathProblems = problems.filter(p => p.category === path.category);

  // Calculate completed problems based on accepted submissions
  const completedProblems = new Set(
    submissions
      .filter(sub => 
        sub.userId === user?.id && 
        sub.status === 'accepted' &&
        pathProblems.some(p => p.id === sub.problemId)
      )
      .map(sub => sub.problemId)
  );

  // Calculate progress
  const totalTasks = 1 + pathProblems.length; // 1 for theory + number of problems
  const completedTasks = (theoryCompleted ? 1 : 0) + completedProblems.size;
  const progressPercentage = (completedTasks / totalTasks) * 100;

  // Debug logging
  useEffect(() => {
    console.log('LearningPath Progress:', {
      pathCategory: path.category,
      totalProblems: pathProblems.length,
      completedProblems: completedProblems.size,
      theoryCompleted,
      totalTasks,
      completedTasks,
      progressPercentage
    });
  }, [submissions, theoryCompleted, path.category]);

  // Auto-switch to exercises tab when returning from problem
  useEffect(() => {
    // If theory is completed and there are completed problems, show exercises tab
    if (theoryCompleted && completedProblems.size > 0) {
      setActiveTab('exercises');
    }
  }, [theoryCompleted, completedProblems.size]);

  const handleMarkTheoryComplete = () => {
    markTheoryComplete(path.id);
    setActiveTab('exercises');
  };

  const handleProblemClick = (problem: Problem) => {
    // Just navigate to problem - don't mark as completed
    onSelectProblem(problem);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white w-12 h-12 rounded-lg flex items-center justify-center">
                {path.level}
              </div>
              <div>
                <h2>{path.title}</h2>
                <p className="text-gray-600">{path.description}</p>
              </div>
            </div>
          </div>
        </div>
        {progressPercentage === 100 && (
          <div className="flex items-center gap-3">
            <Badge className="bg-green-100 text-green-800 gap-1">
              <CheckCircle2 className="w-4 h-4" />
              Hoàn thành
            </Badge>
            <Button 
              onClick={onBack}
              className="bg-green-600 hover:bg-green-700"
            >
              Hoàn thành
            </Button>
          </div>
        )}
      </div>

      {/* Progress Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3>Tiến độ học tập</h3>
                <p className="text-sm text-gray-600">
                  {completedTasks} / {totalTasks} nhiệm vụ hoàn thành
                </p>
              </div>
              <div className="text-2xl text-indigo-600">
                {Math.round(progressPercentage)}%
              </div>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-2">
                <BookOpen className={`w-5 h-5 ${theoryCompleted ? 'text-green-500' : 'text-gray-400'}`} />
                <span className="text-sm">Lý thuyết {theoryCompleted && '✓'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Code className={`w-5 h-5 ${completedProblems.size > 0 ? 'text-green-500' : 'text-gray-400'}`} />
                <span className="text-sm">Bài tập ({completedProblems.size}/{pathProblems.length})</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Topics Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-orange-500" />
            Chủ đề trong lộ trình này
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {path.topics.map((topic) => (
              <Badge key={topic} variant="outline" className="text-sm">
                {topic}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="theory" className="gap-2">
            <BookOpen className="w-4 h-4" />
            Lý thuyết
          </TabsTrigger>
          <TabsTrigger value="exercises" className="gap-2">
            <Code className="w-4 h-4" />
            Bài tập ({pathProblems.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="theory" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Giới thiệu</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none">
              <p className="text-gray-700 whitespace-pre-line">{path.theory.introduction}</p>
            </CardContent>
          </Card>

          {path.theory.concepts.map((concept, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="bg-indigo-100 text-indigo-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">
                    {index + 1}
                  </span>
                  {concept.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-700 whitespace-pre-line">{concept.content}</p>
                
                {concept.example && (
                  <div className="bg-gray-900 text-gray-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Code className="w-4 h-4 text-green-400" />
                      <span className="text-sm">Ví dụ</span>
                    </div>
                    <pre className="text-sm overflow-x-auto">
                      <code>{concept.example}</code>
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <Card className="border-indigo-200 bg-indigo-50">
            <CardHeader>
              <CardTitle>Tổng kết</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-line mb-4">{path.theory.summary}</p>
              
              {!theoryCompleted && (
                <Button 
                  onClick={handleMarkTheoryComplete}
                  className="w-full bg-indigo-600 hover:bg-indigo-700"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Đánh dấu hoàn thành lý thuyết
                </Button>
              )}
              
              {theoryCompleted && (
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Bạn đã hoàn thành phần lý thuyết!</span>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="exercises" className="mt-6 space-y-4">
          {!theoryCompleted && (
            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-orange-600" />
                  <div>
                    <p className="text-orange-800">
                      Hãy hoàn thành phần lý thuyết trước khi làm bài tập
                    </p>
                    <Button 
                      variant="link" 
                      className="text-orange-600 p-0 h-auto"
                      onClick={() => setActiveTab('theory')}
                    >
                      Quay lại lý thuyết →
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {pathProblems.map((problem) => {
              const isCompleted = completedProblems.has(problem.id);
              const difficultyColors = {
                easy: 'text-green-600 bg-green-50',
                medium: 'text-orange-600 bg-orange-50',
                hard: 'text-red-600 bg-red-50',
              };

              return (
                <button
                  key={problem.id}
                  onClick={() => theoryCompleted && handleProblemClick(problem)}
                  disabled={!theoryCompleted}
                  className={`w-full text-left transition-all ${
                    theoryCompleted ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                  }`}
                >
                  <Card 
                    className={`transition-all ${
                      theoryCompleted ? 'hover:shadow-md hover:border-indigo-400' : ''
                    }`}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            {isCompleted ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                            )}
                            <h3 className={isCompleted ? 'text-green-600' : ''}>{problem.title}</h3>
                            <Badge 
                              variant="secondary" 
                              className={difficultyColors[problem.difficulty]}
                            >
                              {problem.difficulty === 'easy' && 'Dễ'}
                              {problem.difficulty === 'medium' && 'Trung bình'}
                              {problem.difficulty === 'hard' && 'Khó'}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 ml-8">
                            {problem.description.substring(0, 100)}...
                          </p>
                        </div>
                        {theoryCompleted && (
                          <div className="ml-4 text-indigo-600">
                            <Play className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </button>
              );
            })}
          </div>

          {pathProblems.length === 0 && (
            <Card>
              <CardContent className="pt-6 text-center text-gray-600">
                <Code className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>Chưa có bài tập nào cho lộ trình này</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}