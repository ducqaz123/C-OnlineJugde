import { 
  User, 
  Mail, 
  Calendar,
  Award,
  BookOpen,
  Users,
  Activity,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { useAuth } from '../contexts/AuthContext';
import { mockSubmissions, mockOrganizations, mockProblems } from '../lib/mockData';

export function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-700';
      case 'teacher':
        return 'bg-blue-100 text-blue-700';
      case 'student':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Quản trị viên';
      case 'teacher':
        return 'Giáo viên';
      case 'student':
        return 'Học sinh';
      default:
        return role;
    }
  };

  // Student-specific data
  const userSubmissions = mockSubmissions.filter(s => s.userId === user.id);
  const acceptedSubmissions = userSubmissions.filter(s => s.status === 'accepted');
  const solvedProblems = new Set(acceptedSubmissions.map(s => s.problemId)).size;

  // Teacher-specific data
  const teacherOrganizations = mockOrganizations.filter(org => org.teacherId === user.id);
  const totalStudents = teacherOrganizations.reduce((sum, org) => sum + org.studentIds.length, 0);

  // Student organizations
  const studentOrganizations = mockOrganizations.filter(org => 
    org.studentIds.includes(user.id)
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'wrong_answer':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      accepted: 'Đúng',
      wrong_answer: 'Sai',
      time_limit: 'Quá thời gian',
      runtime_error: 'Lỗi runtime',
      compile_error: 'Lỗi biên dịch',
      pending: 'Đang chờ',
      running: 'Đang chạy',
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2>Thông tin cá nhân</h2>
        <p className="text-gray-600">Quản lý thông tin và hoạt động của bạn</p>
      </div>

      {/* Profile Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="text-2xl">
                {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3>{user.name}</h3>
                <Badge className={getRoleBadgeColor(user.role)}>
                  {getRoleLabel(user.role)}
                </Badge>
              </div>
              
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Tham gia: {new Date().toLocaleDateString('vi-VN')}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Role-specific content */}
      {user.role === 'student' && (
        <>
          {/* Student Stats */}
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Bài đã giải</p>
                    <p className="text-2xl">{solvedProblems}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tổng nộp bài</p>
                    <p className="text-2xl">{userSubmissions.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tỷ lệ AC</p>
                    <p className="text-2xl">
                      {userSubmissions.length > 0 
                        ? Math.round((acceptedSubmissions.length / userSubmissions.length) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Users className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Lớp học</p>
                    <p className="text-2xl">{studentOrganizations.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Student Organizations */}
          {studentOrganizations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Các lớp đang tham gia
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {studentOrganizations.map(org => (
                    <div key={org.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p>{org.name}</p>
                        <p className="text-sm text-gray-600">{org.description}</p>
                      </div>
                      <Badge variant="outline">{org.studentIds.length} học sinh</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Submissions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Hoạt động gần đây
              </CardTitle>
              <CardDescription>Các lần nộp bài gần đây của bạn</CardDescription>
            </CardHeader>
            <CardContent>
              {userSubmissions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Chưa có hoạt động nào</p>
              ) : (
                <div className="space-y-3">
                  {userSubmissions.slice(0, 5).map(submission => {
                    const problem = mockProblems.find(p => p.id === submission.problemId);
                    return (
                      <div key={submission.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getStatusIcon(submission.status)}
                            <p>{problem?.title || 'Bài tập'}</p>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>{getStatusLabel(submission.status)}</span>
                            <span>Điểm: {submission.score}/100</span>
                            <span>{new Date(submission.submittedAt).toLocaleString('vi-VN')}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {user.role === 'teacher' && (
        <>
          {/* Teacher Stats */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tổ chức</p>
                    <p className="text-2xl">{teacherOrganizations.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <User className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Học sinh</p>
                    <p className="text-2xl">{totalStudents}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Bài tập</p>
                    <p className="text-2xl">{mockProblems.filter(p => p.createdBy === user.id).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Teacher Organizations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Các tổ chức đang quản lý
              </CardTitle>
              <CardDescription>Danh sách các lớp học bạn đang giảng dạy</CardDescription>
            </CardHeader>
            <CardContent>
              {teacherOrganizations.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Chưa có tổ chức nào</p>
              ) : (
                <div className="space-y-4">
                  {teacherOrganizations.map(org => (
                    <div key={org.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4>{org.name}</h4>
                          <p className="text-sm text-gray-600">{org.description}</p>
                        </div>
                        <Badge variant="outline">{org.studentIds.length} học sinh</Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>Tạo: {new Date(org.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      {user.role === 'admin' && (
        <>
          {/* Admin Stats */}
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tổng người dùng</p>
                    <p className="text-2xl">{mockOrganizations.length * 10}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <BookOpen className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tổng bài tập</p>
                    <p className="text-2xl">{mockProblems.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Activity className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Lượt nộp bài</p>
                    <p className="text-2xl">{mockSubmissions.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Award className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tổ chức</p>
                    <p className="text-2xl">{mockOrganizations.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin hệ thống</CardTitle>
              <CardDescription>Tổng quan về hệ thống C++ OJ</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Phiên bản hệ thống</span>
                  <span>v1.0.0</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Ngôn ngữ hỗ trợ</span>
                  <span>C++</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">Trạng thái</span>
                  <Badge className="bg-green-100 text-green-700">Hoạt động</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}