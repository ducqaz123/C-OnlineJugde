import { CheckCircle2, Clock, TrendingUp, Trophy, Users, FileCode, AlertTriangle, Building2, Edit, Trash2, Send, UserPlus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useAuth } from '../contexts/AuthContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useActivity } from '../contexts/ActivityContext';
import { useProblems } from '../contexts/ProblemsContext';
import { mockProblems, mockSubmissions, mockLearningPath } from '../lib/mockData';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function Dashboard() {
  const { user, getAllUsers } = useAuth();
  const { organizations } = useOrganizations();
  const { submissions } = useSubmissions();
  const { getUserActivities } = useActivity();
  const { problems } = useProblems();

  if (!user) return null;
  
  // Get all users for displaying names
  const allUsers = getAllUsers();

  // Helper function to check if a date is today
  const isToday = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  // Helper to get activity icon
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'submission':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'problem_create':
        return <FileCode className="w-5 h-5 text-blue-500" />;
      case 'problem_update':
        return <Edit className="w-5 h-5 text-orange-500" />;
      case 'problem_delete':
        return <Trash2 className="w-5 h-5 text-red-500" />;
      case 'user_delete':
        return <Trash2 className="w-5 h-5 text-red-600" />;
      case 'cheat_warning':
        return <Send className="w-5 h-5 text-yellow-500" />;
      case 'contest_create':
        return <Trophy className="w-5 h-5 text-purple-500" />;
      case 'contest_update':
        return <Edit className="w-5 h-5 text-purple-400" />;
      case 'organization_create':
        return <Building2 className="w-5 h-5 text-indigo-500" />;
      case 'join_request':
        return <Send className="w-5 h-5 text-blue-500" />;
      case 'organization_join':
        return <UserPlus className="w-5 h-5 text-green-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  // Count submissions today
  const submissionsToday = submissions.filter(sub => isToday(sub.submittedAt));
  const todayCount = submissionsToday.length;

  // Get user submissions
  const userSubmissions = mockSubmissions.filter(s => s.userId === user.id);
  const acceptedSubmissions = userSubmissions.filter(s => s.status === 'accepted');

  // Admin Dashboard
  if (user.role === 'admin') {
    // Calculate admin's personal stats
    const adminSubmissions = submissions.filter(s => s.userId === user.id);
    const adminAccepted = adminSubmissions.filter(s => s.status === 'accepted');
    const uniqueProblemsSolved = new Set(adminAccepted.map(s => s.problemId)).size;
    const adminAccuracy = adminSubmissions.length > 0 
      ? Math.round((adminAccepted.length / adminSubmissions.length) * 100)
      : 0;

    // Get admin activities
    const adminActivities = getUserActivities(user.id, 15);

    return (
      <div className="space-y-6">
        <div>
          <h2>Tổng quan hệ thống</h2>
          <p className="text-gray-600">Chào mừng Admin {user.name}</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Tổng người dùng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{allUsers.length}</div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Bài tập</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{mockProblems.length}</div>
                <FileCode className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Bài nộp hôm nay</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{todayCount}</div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Cảnh báo gian lận</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">5</div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h3 className="mb-4">Thống kê cá nhân</h3>
          <div className="grid md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Đã giải</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-3xl">{uniqueProblemsSolved}</div>
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Tổng bài nộp</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-3xl">{adminSubmissions.length}</div>
                  <FileCode className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Độ chính xác</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-3xl">{adminAccuracy}%</div>
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Bài AC</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-3xl">{adminAccepted.length}</div>
                  <Trophy className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Hoạt động gần đây (Hệ thống)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {adminActivities.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Chưa có hoạt động nào trong phiên này
                  </p>
                ) : (
                  adminActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-3">
                        {getActivityIcon(activity.type)}
                        <div>
                          <p className="text-sm">{activity.description}</p>
                          {activity.metadata?.problemTitle && (
                            <p className="text-xs text-gray-500">{activity.metadata.problemTitle}</p>
                          )}
                          {activity.metadata?.targetUserName && (
                            <p className="text-xs text-gray-500">{activity.metadata.targetUserName}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        {new Date(activity.timestamp).toLocaleString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bài nộp của tôi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {adminSubmissions.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Bạn chưa nộp bài nào trong phiên này
                  </p>
                ) : (
                  adminSubmissions.slice(0, 10).map((sub) => {
                    const problem = mockProblems.find(p => p.id === sub.problemId);
                    return (
                      <div key={sub.id} className="flex items-start justify-between py-2 border-b last:border-0">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className={`w-5 h-5 ${sub.status === 'accepted' ? 'text-green-500' : 'text-red-500'}`} />
                          <div>
                            <p className="text-sm">{problem?.title}</p>
                            <p className="text-xs text-gray-500">{sub.status === 'accepted' ? 'Đã AC' : 'Chưa AC'} • {sub.score}%</p>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(sub.submittedAt).toLocaleString('vi-VN', { 
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Teacher Dashboard
  if (user.role === 'teacher') {
    const myOrgs = organizations.filter(org => org.teacherId === user.id);
    const totalStudents = myOrgs.reduce((acc, org) => acc + org.studentIds.length, 0);

    return (
      <div className="space-y-6">
        <div>
          <h2>Bảng điều khiển giáo viên</h2>
          <p className="text-gray-600">Chào mừng {user.name}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Tổ chức của tôi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{myOrgs.length}</div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Học sinh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{totalStudents}</div>
                <Users className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-gray-600">Bài tập đã tạo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-3xl">{mockProblems.filter(p => p.createdBy === user.id).length}</div>
                <FileCode className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Tổ chức của tôi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myOrgs.map((org) => (
                  <div key={org.id} className="p-4 border rounded-lg">
                    <h3 className="mb-1">{org.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{org.description}</p>
                    <p className="text-sm text-gray-500">{org.studentIds.length} học sinh</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bài nộp gần đây</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {submissions.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Chưa có bài nộp nào trong phiên này
                  </p>
                ) : (
                  submissions.slice(0, 10).map((sub) => {
                    const problem = problems.find(p => p.id === sub.problemId);
                    const submitter = allUsers.find(u => u.id === sub.userId);
                    return (
                      <div key={sub.id} className="flex items-start justify-between py-2 border-b last:border-0">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className={`w-4 h-4 ${sub.status === 'accepted' ? 'text-green-500' : 'text-red-500'}`} />
                          <div>
                            <p className="text-sm">{problem?.title || 'Không rõ'}</p>
                            <p className="text-xs text-gray-500">{submitter?.name || 'Unknown'} • {sub.status === 'accepted' ? 'Đúng' : 'Sai'} • {sub.score}%</p>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(sub.submittedAt).toLocaleString('vi-VN', { 
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Student Dashboard
  const stats = user.stats || mockLearningPath.progressStats;
  const myOrganizations = organizations.filter(org => 
    org.studentIds.includes(user.id)
  );
  const availableOrganizations = organizations.filter(org => 
    !org.studentIds.includes(user.id)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2>Bảng điều khiển học sinh</h2>
        <p className="text-gray-600">Chào mừng {user.name}</p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Đã giải</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{stats.totalSolved}</div>
              <CheckCircle2 className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Độ chính xác</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{stats.accuracy}%</div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Tổ chức tham gia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">{myOrganizations.length}</div>
              <Building2 className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Hạng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-3xl">#42</div>
              <Trophy className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tổ chức của tôi</CardTitle>
            <CardDescription>Các tổ chức bạn ã tham gia</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {myOrganizations.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  Bạn chưa tham gia tổ chức nào
                </p>
              ) : (
                myOrganizations.map((org) => (
                  <div key={org.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-sm mb-1">{org.name}</h3>
                        <p className="text-xs text-gray-600">{org.description}</p>
                      </div>
                      <Badge variant="secondary" className="ml-2">
                        {org.studentIds.length} thành viên
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tổ chức có sẵn</CardTitle>
            <CardDescription>Các tổ chức bạn có thể tham gia</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {availableOrganizations.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  Không có tổ chức nào khả dụng
                </p>
              ) : (
                availableOrganizations.slice(0, 3).map((org) => (
                  <div key={org.id} className="p-3 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-sm mb-1">{org.name}</h3>
                        <p className="text-xs text-gray-600">{org.description}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      {org.studentIds.length} thành viên
                    </p>
                    <Button size="sm" variant="outline" className="w-full text-xs">
                      Xem chi tiết
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tiến độ học tập</CardTitle>
            <CardDescription>Phân bố bài tập theo độ khó</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Dễ</span>
                <span>{stats.easyCount} bài</span>
              </div>
              <Progress value={(stats.easyCount / stats.totalSolved) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Trung bình</span>
                <span>{stats.mediumCount} bài</span>
              </div>
              <Progress value={(stats.mediumCount / stats.totalSolved) * 100} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Khó</span>
                <span>{stats.hardCount} bài</span>
              </div>
              <Progress value={(stats.hardCount / stats.totalSolved) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(() => {
                const studentActivities = getUserActivities(user.id, 15);
                
                if (studentActivities.length === 0) {
                  return (
                    <p className="text-sm text-gray-500 text-center py-4">
                      Chưa có hoạt động nào trong phiên này
                    </p>
                  );
                }
                
                return studentActivities.map((activity) => {
                  // Get problem title for submissions
                  let problemTitle = 'Không rõ';
                  if (activity.type === 'submission' && activity.metadata?.problemId) {
                    const problem = problems.find(p => p.id === activity.metadata?.problemId);
                    problemTitle = problem?.title || 'Không rõ';
                  }
                  
                  return (
                    <div key={activity.id} className="flex items-start justify-between py-2 border-b last:border-0">
                      <div className="flex items-center gap-3">
                        {getActivityIcon(activity.type)}
                        <div>
                          <p className="text-sm">{activity.description}</p>
                          {activity.type === 'submission' && (
                            <p className="text-xs text-gray-500">
                              {problemTitle} • {activity.metadata?.status === 'accepted' ? 'Đã AC' : 'Chưa AC'} • {activity.metadata?.score || 0}%
                            </p>
                          )}
                          {activity.metadata?.organizationName && (
                            <p className="text-xs text-gray-500">{activity.metadata.organizationName}</p>
                          )}
                          {activity.metadata?.contestName && (
                            <p className="text-xs text-gray-500">Contest: {activity.metadata.contestName}</p>
                          )}
                          {activity.metadata?.pathName && (
                            <p className="text-xs text-gray-500">Lộ trình: {activity.metadata.pathName}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(activity.timestamp).toLocaleString('vi-VN', { 
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}