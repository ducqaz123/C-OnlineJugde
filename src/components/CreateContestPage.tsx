import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, X, Calendar, Clock, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useContests } from '../contexts/ContestsContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { Contest, Problem, TestCase } from '../types';

interface CreateContestPageProps {
  onBack: () => void;
  editContest?: Contest | null;
}

export function CreateContestPage({ onBack, editContest }: CreateContestPageProps) {
  const { user } = useAuth();
  const { createContest, updateContest } = useContests();
  const { organizations } = useOrganizations();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('120'); // minutes
  const [organizationId, setOrganizationId] = useState<string>('none');
  const [customProblems, setCustomProblems] = useState<Omit<Problem, 'id' | 'createdAt'>[]>([]);
  const [expandedProblemIndex, setExpandedProblemIndex] = useState<number | null>(null);

  useEffect(() => {
    if (editContest) {
      setTitle(editContest.title);
      setDescription(editContest.description);
      
      const start = new Date(editContest.startTime);
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      
      const end = new Date(editContest.endTime);
      const durationMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
      setDuration(durationMinutes.toString());
      
      setOrganizationId(editContest.organizationId || 'none');
      
      if (editContest.customProblems) {
        setCustomProblems(editContest.customProblems.map(p => ({
          title: p.title,
          description: p.description,
          difficulty: p.difficulty,
          category: p.category,
          timeLimit: p.timeLimit,
          memoryLimit: p.memoryLimit,
          testCases: p.testCases,
          createdBy: p.createdBy,
          organizationId: p.organizationId,
          tags: p.tags,
        })));
      }
    }
  }, [editContest]);

  const userOrganizations = user?.role === 'teacher'
    ? organizations.filter(org => org.teacherId === user.id)
    : organizations;

  const addNewProblem = () => {
    const newProblem: Omit<Problem, 'id' | 'createdAt'> = {
      title: '',
      description: '',
      difficulty: 'easy',
      category: 'Basic',
      timeLimit: 1,
      memoryLimit: 256,
      testCases: [
        {
          id: 'tc_1',
          input: '',
          expectedOutput: '',
          isHidden: false,
        }
      ],
      createdBy: user?.id || '',
      tags: [],
    };
    setCustomProblems([...customProblems, newProblem]);
    setExpandedProblemIndex(customProblems.length);
  };

  const removeProblem = (index: number) => {
    setCustomProblems(customProblems.filter((_, i) => i !== index));
    if (expandedProblemIndex === index) {
      setExpandedProblemIndex(null);
    }
  };

  const updateProblem = (index: number, updates: Partial<Omit<Problem, 'id' | 'createdAt'>>) => {
    setCustomProblems(customProblems.map((p, i) => 
      i === index ? { ...p, ...updates } : p
    ));
  };

  const addTestCase = (problemIndex: number) => {
    const problem = customProblems[problemIndex];
    const newTestCase: TestCase = {
      id: `tc_${Date.now()}`,
      input: '',
      expectedOutput: '',
      isHidden: false,
    };
    updateProblem(problemIndex, {
      testCases: [...problem.testCases, newTestCase]
    });
  };

  const removeTestCase = (problemIndex: number, testCaseId: string) => {
    const problem = customProblems[problemIndex];
    updateProblem(problemIndex, {
      testCases: problem.testCases.filter(tc => tc.id !== testCaseId)
    });
  };

  const updateTestCase = (problemIndex: number, testCaseId: string, updates: Partial<TestCase>) => {
    const problem = customProblems[problemIndex];
    updateProblem(problemIndex, {
      testCases: problem.testCases.map(tc => 
        tc.id === testCaseId ? { ...tc, ...updates } : tc
      )
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Vui lòng nhập tên bài kiểm tra');
      return;
    }

    if (!startDate || !startTime) {
      toast.error('Vui lòng chọn thời gian bắt đầu');
      return;
    }

    if (customProblems.length === 0) {
      toast.error('Vui lòng thêm ít nhất 1 đề bài');
      return;
    }

    // Validate all problems
    for (let i = 0; i < customProblems.length; i++) {
      const problem = customProblems[i];
      if (!problem.title.trim()) {
        toast.error(`Đề bài ${i + 1}: Vui lòng nhập tiêu đề`);
        return;
      }
      if (!problem.description.trim()) {
        toast.error(`Đề bài ${i + 1}: Vui lòng nhập mô tả`);
        return;
      }
      if (problem.testCases.length === 0) {
        toast.error(`Đề bài ${i + 1}: Vui lòng thêm ít nhất 1 test case`);
        return;
      }
      for (let j = 0; j < problem.testCases.length; j++) {
        const tc = problem.testCases[j];
        if (!tc.input.trim() || !tc.expectedOutput.trim()) {
          toast.error(`Đề bài ${i + 1}, Test case ${j + 1}: Vui lòng nhập đầy đủ input và output`);
          return;
        }
      }
    }

    const startDateTime = new Date(`${startDate}T${startTime}`);
    const endDateTime = new Date(startDateTime.getTime() + parseInt(duration) * 60000);

    // Convert custom problems to full Problem objects
    const problemsWithIds: Problem[] = customProblems.map((p, index) => ({
      ...p,
      id: `prob_contest_${Date.now()}_${index}`,
      createdAt: new Date().toISOString(),
    }));

    const contestData = {
      title: title.trim(),
      description: description.trim(),
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      problemIds: [], // Empty for custom problems
      customProblems: problemsWithIds,
      organizationId: organizationId === 'none' ? undefined : organizationId,
      createdBy: user?.id || '',
    };

    if (editContest) {
      updateContest(editContest.id, contestData);
      toast.success('Đã cập nhật bài kiểm tra');
    } else {
      createContest(contestData);
      toast.success('Đã tạo bài kiểm tra mới');
    }

    onBack();
  };

  const getDifficultyBadge = (difficulty: string) => {
    const variants = {
      easy: { label: 'Dễ', className: 'bg-green-100 text-green-700' },
      medium: { label: 'Trung bình', className: 'bg-yellow-100 text-yellow-700' },
      hard: { label: 'Khó', className: 'bg-red-100 text-red-700' },
    };
    const config = variants[difficulty as keyof typeof variants] || variants.easy;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1>{editContest ? 'Chỉnh sửa bài kiểm tra' : 'Tạo bài kiểm tra mới'}</h1>
          <p className="text-gray-600 mt-1">
            {editContest ? 'Cập nhật thông tin bài kiểm tra' : 'Tạo bài kiểm tra với đề bài riêng'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cơ bản</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Tên bài kiểm tra *</Label>
              <Input
                id="title"
                placeholder="Ví dụ: Kiểm tra giữa kỳ - Lập trình C++ cơ bản"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Mô tả</Label>
              <Textarea
                id="description"
                placeholder="Mô tả về nội dung, yêu cầu, và quy định của bài kiểm tra..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="startDate">Ngày bắt đầu *</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="startTime">Giờ bắt đầu *</Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="duration">Thời lượng (phút) *</Label>
                <Input
                  id="duration"
                  type="number"
                  min="5"
                  max="1440"
                  placeholder="120"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                />
              </div>
            </div>

            {userOrganizations.length > 0 && (
              <div>
                <Label htmlFor="organization">Tổ chức (tùy chọn)</Label>
                <Select value={organizationId} onValueChange={setOrganizationId}>
                  <SelectTrigger id="organization">
                    <SelectValue placeholder="Chọn tổ chức hoặc để trống cho public" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Không có (Public)</SelectItem>
                    {userOrganizations.map(org => (
                      <SelectItem key={org.id} value={org.id}>
                        {org.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Custom Problems */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Đề bài ({customProblems.length})</CardTitle>
              <Button type="button" onClick={addNewProblem}>
                <Plus className="w-4 h-4 mr-2" />
                Thêm đề bài
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {customProblems.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>Chưa có đề bài nào</p>
                <p className="text-sm mt-1">Nhấn "Thêm đề bài" để bắt đầu</p>
              </div>
            ) : (
              <div className="space-y-4">
                {customProblems.map((problem, problemIndex) => (
                  <Card key={problemIndex} className="border-2">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <span className="text-sm font-medium">Bài {problemIndex + 1}</span>
                          {problem.title && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span className="text-sm truncate">{problem.title}</span>
                            </>
                          )}
                          {getDifficultyBadge(problem.difficulty)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setExpandedProblemIndex(
                              expandedProblemIndex === problemIndex ? null : problemIndex
                            )}
                          >
                            {expandedProblemIndex === problemIndex ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeProblem(problemIndex)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>

                    {expandedProblemIndex === problemIndex && (
                      <CardContent className="space-y-4 pt-0">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label>Tiêu đề *</Label>
                            <Input
                              value={problem.title}
                              onChange={(e) => updateProblem(problemIndex, { title: e.target.value })}
                              placeholder="Ví dụ: Tìm số lớn nhất"
                              required
                            />
                          </div>

                          <div>
                            <Label>Danh mục</Label>
                            <Input
                              value={problem.category}
                              onChange={(e) => updateProblem(problemIndex, { category: e.target.value })}
                              placeholder="Ví dụ: Vòng lặp"
                            />
                          </div>
                        </div>

                        <div>
                          <Label>Mô tả đề bài *</Label>
                          <Textarea
                            value={problem.description}
                            onChange={(e) => updateProblem(problemIndex, { description: e.target.value })}
                            placeholder="Viết mô tả chi tiết đề bài, yêu cầu input/output..."
                            rows={6}
                            required
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label>Độ khó</Label>
                            <Select
                              value={problem.difficulty}
                              onValueChange={(value: 'easy' | 'medium' | 'hard') => 
                                updateProblem(problemIndex, { difficulty: value })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="easy">Dễ</SelectItem>
                                <SelectItem value="medium">Trung bình</SelectItem>
                                <SelectItem value="hard">Khó</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label>Time limit (s)</Label>
                            <Input
                              type="number"
                              min="1"
                              max="10"
                              value={problem.timeLimit}
                              onChange={(e) => updateProblem(problemIndex, { 
                                timeLimit: parseInt(e.target.value) || 1 
                              })}
                            />
                          </div>

                          <div>
                            <Label>Memory limit (MB)</Label>
                            <Input
                              type="number"
                              min="128"
                              max="512"
                              value={problem.memoryLimit}
                              onChange={(e) => updateProblem(problemIndex, { 
                                memoryLimit: parseInt(e.target.value) || 256 
                              })}
                            />
                          </div>
                        </div>

                        {/* Test Cases */}
                        <div className="border-t pt-4">
                          <div className="flex items-center justify-between mb-3">
                            <Label>Test Cases *</Label>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => addTestCase(problemIndex)}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              Thêm test case
                            </Button>
                          </div>

                          <div className="space-y-3">
                            {problem.testCases.map((testCase, tcIndex) => (
                              <Card key={testCase.id} className="bg-gray-50">
                                <CardContent className="p-3">
                                  <div className="flex items-start gap-3">
                                    <span className="text-sm font-medium pt-2">#{tcIndex + 1}</span>
                                    <div className="flex-1 space-y-2">
                                      <div>
                                        <Label className="text-xs">Input</Label>
                                        <Textarea
                                          value={testCase.input}
                                          onChange={(e) => updateTestCase(
                                            problemIndex,
                                            testCase.id,
                                            { input: e.target.value }
                                          )}
                                          placeholder="Input của test case"
                                          rows={2}
                                          className="text-sm"
                                          required
                                        />
                                      </div>
                                      <div>
                                        <Label className="text-xs">Expected Output</Label>
                                        <Textarea
                                          value={testCase.expectedOutput}
                                          onChange={(e) => updateTestCase(
                                            problemIndex,
                                            testCase.id,
                                            { expectedOutput: e.target.value }
                                          )}
                                          placeholder="Output mong đợi"
                                          rows={2}
                                          className="text-sm"
                                          required
                                        />
                                      </div>
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => removeTestCase(problemIndex, testCase.id)}
                                      disabled={problem.testCases.length === 1}
                                    >
                                      <X className="w-4 h-4 text-red-500" />
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onBack}>
            Hủy
          </Button>
          <Button type="submit">
            {editContest ? 'Cập nhật' : 'Tạo bài kiểm tra'}
          </Button>
        </div>
      </form>
    </div>
  );
}
