import { useState } from 'react';
import { 
  ArrowLeft, 
  Users, 
  Calendar, 
  BookOpen,
  Trophy,
  Code,
  Clock,
  CheckCircle2,
  Plus,
  Trash2,
  Award,
  TrendingUp,
  Target,
  Medal,
  Edit
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { Organization, Problem } from '../types';
import { useProblems } from '../contexts/ProblemsContext';
import { useContests } from '../contexts/ContestsContext';
import { useAuth } from '../contexts/AuthContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { toast } from 'sonner';

interface OrganizationDetailPageProps {
  organization: Organization;
  onBack: () => void;
  onSelectProblem?: (problem: Problem) => void;
  onCreateProblem?: (organizationId: string, organization: Organization) => void;
  onEditProblem?: (problem: Problem) => void;
  onSelectContest?: (contest: any) => void;
}

export function OrganizationDetailPage({ organization, onBack, onSelectProblem, onCreateProblem, onEditProblem, onSelectContest }: OrganizationDetailPageProps) {
  const { user, getAllUsers } = useAuth();
  const { problems } = useProblems();
  const { contests } = useContests();
  const { removeStudentFromOrganization } = useOrganizations();
  const [removeStudentDialog, setRemoveStudentDialog] = useState<{ studentId: string; studentName: string } | null>(null);
  
  const allUsers = getAllUsers();
  const teacher = allUsers.find(u => u.id === organization.teacherId);
  const students = allUsers.filter(u => organization.studentIds.includes(u.id));
  
  // Filter problems and contests for this organization
  const orgProblems = problems.filter(p => p.organizationId === organization.id);
  const orgContests = contests.filter(c => c.organizationId === organization.id);

  const isTeacher = user?.role === 'teacher' && user?.id === organization.teacherId;

  // Calculate leaderboard
  const leaderboard = students
    .map(student => ({
      ...student,
      totalSolved: student.stats?.totalSolved || 0,
      accuracy: student.stats?.accuracy || 0,
      easyCount: student.stats?.easyCount || 0,
      mediumCount: student.stats?.mediumCount || 0,
      hardCount: student.stats?.hardCount || 0,
      totalSubmissions: student.stats?.totalSubmissions || 0,
      // Calculate score: hard problems worth more
      score: (student.stats?.easyCount || 0) * 10 + 
             (student.stats?.mediumCount || 0) * 20 + 
             (student.stats?.hardCount || 0) * 30
    }))
    .sort((a, b) => {
      // Sort by score first, then by accuracy
      if (b.score !== a.score) return b.score - a.score;
      return b.accuracy - a.accuracy;
    });

  const handleRemoveStudent = () => {
    if (!removeStudentDialog) return;
    
    removeStudentFromOrganization(organization.id, removeStudentDialog.studentId);
    toast.success(`Đã xóa ${removeStudentDialog.studentName} khỏi tổ chức`);
    setRemoveStudentDialog(null);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'Dễ';
      case 'medium':
        return 'Trung bình';
      case 'hard':
        return 'Khó';
      default:
        return difficulty;
    }
  };

  const getContestStatus = (startTime: string, endTime: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (now < start) {
      return { label: 'Sắp diễn ra', color: 'bg-blue-500' };
    } else if (now >= start && now <= end) {
      return { label: 'Đang diễn ra', color: 'bg-green-500' };
    } else {
      return { label: 'Đã kết thúc', color: 'bg-gray-500' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Quay lại
        </Button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="mb-2">{organization.name}</h1>
            <p className="text-gray-600">{organization.description}</p>
          </div>
        </div>
      </div>

      {/* Organization Info */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Giáo viên</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-600">
                  {teacher?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </span>
              </div>
              <div>
                <p className="text-sm">{teacher?.name}</p>
                <p className="text-xs text-gray-500">{teacher?.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Học sinh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl">{students.length}/{organization.maxStudents}</p>
                <p className="text-xs text-gray-500">Đã đăng ký</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Ngày bắt đầu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              <span className="text-sm">{new Date(organization.startDate).toLocaleDateString('vi-VN')}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Hạn đăng ký</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              <span className="text-sm">{new Date(organization.registrationDeadline).toLocaleDateString('vi-VN')}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="problems" className="w-full">
        <TabsList>
          <TabsTrigger value="problems">
            <BookOpen className="w-4 h-4 mr-2" />
            Bài tập ({orgProblems.length})
          </TabsTrigger>
          <TabsTrigger value="contests">
            <Trophy className="w-4 h-4 mr-2" />
            Cuộc thi ({orgContests.length})
          </TabsTrigger>
          <TabsTrigger value="leaderboard">
            <Award className="w-4 h-4 mr-2" />
            Bảng xếp hạng
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="w-4 h-4 mr-2" />
            Thành viên ({students.length})
          </TabsTrigger>
        </TabsList>

        {/* Problems Tab */}
        <TabsContent value="problems" className="mt-6">
          {isTeacher && (
            <div className="mb-4">
              <Button onClick={() => onCreateProblem?.(organization.id, organization)}>
                <Plus className="w-4 h-4 mr-2" />
                Tạo bài tập mới
              </Button>
            </div>
          )}
          
          {orgProblems.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="mb-2">Chưa có bài tập nào</h3>
                <p className="text-gray-600">
                  {isTeacher 
                    ? 'Tạo bài tập đầu tiên cho tổ chức này' 
                    : 'Giáo viên chưa tạo bài tập cho tổ chức này'}
                </p>
                {isTeacher && (
                  <Button 
                    className="mt-4"
                    onClick={() => onCreateProblem?.(organization.id, organization)}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Tạo bài tập ngay
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {orgProblems.map((problem) => (
                <Card 
                  key={problem.id} 
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div 
                        className="flex-1 cursor-pointer"
                        onClick={() => onSelectProblem?.(problem)}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-base">{problem.title}</h3>
                          <Badge 
                            variant="outline" 
                            className={getDifficultyColor(problem.difficulty)}
                          >
                            {getDifficultyLabel(problem.difficulty)}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">{problem.description}</p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{problem.timeLimit}s</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Code className="w-3 h-3" />
                            <span>{problem.memoryLimit}MB</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-4 flex gap-2">
                        {isTeacher && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditProblem?.(problem);
                            }}
                          >
                            <Edit className="w-4 h-4 text-blue-500" />
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => onSelectProblem?.(problem)}>
                          Làm bài
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="mt-6">
          {students.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Award className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="mb-2">Chưa có dữ liệu xếp hạng</h3>
                <p className="text-gray-600">Chưa có học sinh nào trong tổ chức</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Top 3 Cards */}
              {leaderboard.length >= 3 && (
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Rank 2 */}
                  <Card className="border-2 border-gray-300">
                    <CardContent className="pt-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mx-auto mb-3">
                        <Medal className="w-8 h-8 text-gray-600" />
                      </div>
                      <div className="text-3xl mb-1">🥈</div>
                      <p className="font-medium mb-1">{leaderboard[1].name}</p>
                      <p className="text-2xl mb-2">{leaderboard[1].score} điểm</p>
                      <div className="flex justify-center gap-4 text-sm text-gray-600">
                        <div>
                          <p className="text-xs">Đã giải</p>
                          <p className="font-medium">{leaderboard[1].totalSolved}</p>
                        </div>
                        <div>
                          <p className="text-xs">Độ chính xác</p>
                          <p className="font-medium">{leaderboard[1].accuracy}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Rank 1 */}
                  <Card className="border-2 border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50 transform scale-105">
                    <CardContent className="pt-6 text-center">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mx-auto mb-3">
                        <Trophy className="w-10 h-10 text-white" />
                      </div>
                      <div className="text-4xl mb-1">🏆</div>
                      <p className="font-medium mb-1">{leaderboard[0].name}</p>
                      <p className="text-3xl mb-2">{leaderboard[0].score} điểm</p>
                      <div className="flex justify-center gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-600">Đã giải</p>
                          <p className="font-medium">{leaderboard[0].totalSolved}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Độ chính xác</p>
                          <p className="font-medium">{leaderboard[0].accuracy}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Rank 3 */}
                  <Card className="border-2 border-orange-300">
                    <CardContent className="pt-6 text-center">
                      <div className="w-16 h-16 rounded-full bg-orange-200 flex items-center justify-center mx-auto mb-3">
                        <Medal className="w-8 h-8 text-orange-600" />
                      </div>
                      <div className="text-3xl mb-1">🥉</div>
                      <p className="font-medium mb-1">{leaderboard[2].name}</p>
                      <p className="text-2xl mb-2">{leaderboard[2].score} điểm</p>
                      <div className="flex justify-center gap-4 text-sm text-gray-600">
                        <div>
                          <p className="text-xs">Đã giải</p>
                          <p className="font-medium">{leaderboard[2].totalSolved}</p>
                        </div>
                        <div>
                          <p className="text-xs">Độ chính xác</p>
                          <p className="font-medium">{leaderboard[2].accuracy}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Full Leaderboard */}
              <Card>
                <CardHeader>
                  <CardTitle>Bảng xếp hạng đầy đủ</CardTitle>
                  <CardDescription>
                    Xếp hạng dựa trên điểm số và độ chính xác
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {leaderboard.map((student, index) => {
                      const getRankColor = (rank: number) => {
                        if (rank === 0) return 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white';
                        if (rank === 1) return 'bg-gradient-to-r from-gray-300 to-gray-400 text-white';
                        if (rank === 2) return 'bg-gradient-to-r from-orange-300 to-orange-400 text-white';
                        return 'bg-gray-100 text-gray-700';
                      };

                      const getRankIcon = (rank: number) => {
                        if (rank === 0) return '🏆';
                        if (rank === 1) return '🥈';
                        if (rank === 2) return '🥉';
                        return `#${rank + 1}`;
                      };

                      return (
                        <div 
                          key={student.id} 
                          className={`flex items-center justify-between p-4 rounded-lg border ${
                            index < 3 ? 'bg-gradient-to-r from-gray-50 to-white' : 'bg-white'
                          } hover:shadow-md transition-shadow`}
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${getRankColor(index)}`}>
                              {getRankIcon(index)}
                            </div>
                            
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white">
                              {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <p className="font-medium">{student.name}</p>
                                {index < 3 && (
                                  <Badge variant="secondary" className="text-xs">
                                    Top {index + 1}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-500">{student.email}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <p className="text-2xl font-bold text-indigo-600">{student.score}</p>
                              <p className="text-xs text-gray-500">Điểm</p>
                            </div>
                            
                            <div className="text-center">
                              <p className="text-lg font-medium">{student.totalSolved}</p>
                              <p className="text-xs text-gray-500">Đã giải</p>
                            </div>
                            
                            <div className="text-center min-w-[80px]">
                              <div className="flex gap-1 justify-center mb-1">
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                  <span className="text-xs">{student.easyCount}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                                  <span className="text-xs">{student.mediumCount}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                  <span className="text-xs">{student.hardCount}</span>
                                </div>
                              </div>
                              <p className="text-xs text-gray-500">Phân loại</p>
                            </div>
                            
                            <div className="text-center">
                              <div className="flex items-center gap-1">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                                <p className="text-lg font-medium">{student.accuracy}%</p>
                              </div>
                              <p className="text-xs text-gray-500">Độ chính xác</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Statistics Summary */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-2xl">{students.length}</p>
                        <p className="text-sm text-gray-600">Học sinh</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <Target className="w-6 h-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-2xl">
                          {Math.round(leaderboard.reduce((sum, s) => sum + s.totalSolved, 0) / leaderboard.length || 0)}
                        </p>
                        <p className="text-sm text-gray-600">TB bài giải</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-2xl">
                          {Math.round(leaderboard.reduce((sum, s) => sum + s.accuracy, 0) / leaderboard.length || 0)}%
                        </p>
                        <p className="text-sm text-gray-600">TB độ chính xác</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                        <Code className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-2xl">{orgProblems.length}</p>
                        <p className="text-sm text-gray-600">Bài tập</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Contests Tab */}
        <TabsContent value="contests" className="mt-6">
          {orgContests.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="mb-2">Chưa có cuộc thi nào</h3>
                <p className="text-gray-600">Giáo viên chưa tạo cuộc thi cho tổ chức này</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {orgContests.map((contest) => {
                const status = getContestStatus(contest.startTime, contest.endTime);
                const duration = Math.floor(
                  (new Date(contest.endTime).getTime() - new Date(contest.startTime).getTime()) / (1000 * 60)
                );
                
                return (
                  <Card key={contest.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base">{contest.title}</CardTitle>
                          <CardDescription className="mt-1">{contest.description}</CardDescription>
                        </div>
                        <Badge className={status.color}>{status.label}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>Bắt đầu: {new Date(contest.startTime).toLocaleString('vi-VN')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>Thời gian: {duration} phút</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <BookOpen className="w-4 h-4" />
                          <span>{contest.customProblems?.length || contest.problemIds.length} bài tập</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="w-4 h-4" />
                          <span>{contest.participants.length} thí sinh</span>
                        </div>
                      </div>

                      <Button 
                        className="w-full" 
                        variant={status.label === 'Đang diễn ra' ? 'default' : 'outline'}
                        disabled={status.label === 'Đã kết thúc'}
                        onClick={() => onSelectContest?.(contest)}
                      >
                        Xem chi tiết
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value="members" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Danh sách thành viên</CardTitle>
              <CardDescription>{students.length} học sinh trong tổ chức</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {students.map((student, index) => (
                  <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-sm">
                          {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm">{student.name}</p>
                          {index < 3 && (
                            <Badge variant="secondary" className="text-xs">
                              Top {index + 1}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          <span>{student.stats?.totalSolved || 0} bài</span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Độ chính xác: {student.stats?.accuracy || 0}%
                        </p>
                      </div>
                      
                      {isTeacher && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRemoveStudentDialog({
                            studentId: student.id,
                            studentName: student.name
                          })}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Remove Student Confirmation Dialog */}
      <AlertDialog open={!!removeStudentDialog} onOpenChange={(open) => !open && setRemoveStudentDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa học sinh</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa <strong>{removeStudentDialog?.studentName}</strong> khỏi tổ chức này?
              <br />
              <br />
              Học sinh sẽ không còn quyền truy cập vào các bài tập và bài kiểm tra của tổ chức.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveStudent}
              className="bg-red-600 hover:bg-red-700"
            >
              Xóa khỏi tổ chức
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}