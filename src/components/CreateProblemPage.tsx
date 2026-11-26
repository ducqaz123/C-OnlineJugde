import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import { useProblems } from '../contexts/ProblemsContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { PROBLEM_CATEGORIES } from '../lib/constants';
import { Problem } from '../types';

interface CreateProblemPageProps {
  onBack: () => void;
  editProblem?: Problem | null;
  preselectedOrganizationId?: string;
}

interface TestCase {
  input: string;
  output: string;
  isHidden: boolean;
}

export function CreateProblemPage({ onBack, editProblem, preselectedOrganizationId }: CreateProblemPageProps) {
  const { user } = useAuth();
  const { addProblem, updateProblem } = useProblems();
  const { organizations } = useOrganizations();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [category, setCategory] = useState('Basic');
  const [timeLimit, setTimeLimit] = useState('1');
  const [memoryLimit, setMemoryLimit] = useState('256');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [organizationId, setOrganizationId] = useState<string>(preselectedOrganizationId || '');
  const [testCases, setTestCases] = useState<TestCase[]>([
    { input: '', output: '', isHidden: false }
  ]);

  useEffect(() => {
    if (editProblem) {
      setTitle(editProblem.title);
      setDescription(editProblem.description);
      setDifficulty(editProblem.difficulty);
      setCategory(editProblem.category);
      setTimeLimit(editProblem.timeLimit.toString());
      setMemoryLimit(editProblem.memoryLimit.toString());
      setTags(editProblem.tags);
      setOrganizationId(editProblem.organizationId || '');
      setTestCases(editProblem.testCases.map(tc => ({
        input: tc.input,
        output: tc.expectedOutput,
        isHidden: tc.isHidden
      })));
    }
  }, [editProblem]);

  // Get organizations based on user role
  const userOrganizations = user?.role === 'teacher'
    ? organizations.filter(org => org.teacherId === user.id)
    : user?.role === 'admin'
    ? organizations
    : [];

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleAddTestCase = () => {
    setTestCases([...testCases, { input: '', output: '', isHidden: false }]);
  };

  const handleRemoveTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleTestCaseChange = (index: number, field: keyof TestCase, value: string | boolean) => {
    const newTestCases = [...testCases];
    newTestCases[index] = { ...newTestCases[index], [field]: value };
    setTestCases(newTestCases);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !description) {
      toast.error('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (testCases.length === 0 || testCases.some(tc => !tc.input || !tc.output)) {
      toast.error('Vui lòng thêm ít nhất một test case hợp lệ');
      return;
    }

    const problemData = {
      title: title.trim(),
      description: description.trim(),
      difficulty,
      category,
      timeLimit: parseInt(timeLimit),
      memoryLimit: parseInt(memoryLimit),
      testCases: testCases.map((tc, idx) => ({
        id: `tc_${Date.now()}_${idx}`,
        input: tc.input,
        expectedOutput: tc.output,
        isHidden: tc.isHidden,
      })),
      createdBy: user?.id || '',
      organizationId: organizationId || undefined,
      tags,
    };

    if (editProblem) {
      updateProblem(editProblem.id, problemData);
      toast.success('🎉 🎉 Cập nhật bài tập thành công!');
    } else {
      addProblem(problemData);
      toast.success('🎉 🎉 Tạo bài tập thành công!');
    }
    
    onBack();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại
        </Button>
        <h2>{editProblem ? 'Chỉnh sửa bài tập' : 'Tạo bài tập mới'}</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cơ bản</CardTitle>
            <CardDescription>Điền thông tin chung về bài tập</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Tiêu đề bài tập *</Label>
              <Input
                id="title"
                placeholder="Ví dụ: Tổng hai số"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="difficulty">Độ khó *</Label>
                <Select value={difficulty} onValueChange={(value: any) => setDifficulty(value)}>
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

              <div className="space-y-2">
                <Label htmlFor="category">Dạng bài *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROBLEM_CATEGORIES.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeLimit">Giới hạn thời gian (giây) *</Label>
                <Input
                  id="timeLimit"
                  type="number"
                  min="1"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="memoryLimit">Giới hạn bộ nhớ (MB) *</Label>
                <Input
                  id="memoryLimit"
                  type="number"
                  min="1"
                  value={memoryLimit}
                  onChange={(e) => setMemoryLimit(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Mô tả đề bài *</Label>
              <Textarea
                id="description"
                placeholder="Mô tả chi tiết đề bài, input, output, ví dụ..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={10}
                required
              />
              <p className="text-xs text-gray-500">
                Hỗ trợ Markdown để định dạng văn bản
              </p>
            </div>

            {userOrganizations.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="organization">Tổ chức (tùy chọn)</Label>
                <Select value={organizationId || 'none'} onValueChange={(value) => setOrganizationId(value === 'none' ? '' : value)}>
                  <SelectTrigger>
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
                <p className="text-xs text-gray-500">
                  Nếu chọn tổ chức, chỉ học sinh trong tổ chức đó mới thấy bài tập
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <div className="flex gap-2">
                <Input
                  id="tags"
                  placeholder="Thêm tag (ví dụ: math, array)"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                />
                <Button type="button" onClick={handleAddTag}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 hover:text-red-600"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Test Cases</CardTitle>
                <CardDescription>Thêm các test case để chấm bài tự động</CardDescription>
              </div>
              <Button type="button" onClick={handleAddTestCase} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Thêm test case
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {testCases.map((testCase, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <h4>Test case {index + 1}</h4>
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={testCase.isHidden}
                        onChange={(e) => handleTestCaseChange(index, 'isHidden', e.target.checked)}
                      />
                      Ẩn test case
                    </label>
                    {testCases.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveTestCase(index)}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Input</Label>
                    <Textarea
                      placeholder="Dữ liệu đầu vào..."
                      value={testCase.input}
                      onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                      rows={4}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Expected Output</Label>
                    <Textarea
                      placeholder="Kết quả mong đợi..."
                      value={testCase.output}
                      onChange={(e) => handleTestCaseChange(index, 'output', e.target.value)}
                      rows={4}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onBack}>
            Hủy
          </Button>
          <Button type="submit">
            {editProblem ? 'Cập nhật bài tập' : 'Tạo bài tập'}
          </Button>
        </div>
      </form>
    </div>
  );
}