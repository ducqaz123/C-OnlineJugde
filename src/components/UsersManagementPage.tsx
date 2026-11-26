import { useState, useEffect } from 'react';
import { Users, Trash2, Shield, GraduationCap, UserCircle, Building2, Code, Clock, HardDrive } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';
import { useAuth } from '../contexts/AuthContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useActivity } from '../contexts/ActivityContext';
import { User, Organization, Submission } from '../types';
import { toast } from 'sonner';
import { mockProblems } from '../lib/mockData';

export function UsersManagementPage() {
  const { getAllUsers, deleteUser, user: currentUser, getOnlineUsers } = useAuth();
  const { organizations } = useOrganizations();
  const { getAllSubmissions } = useSubmissions();
  const { addActivity } = useActivity();
  const [searchQuery, setSearchQuery] = useState('');
  const [orgSearchQuery, setOrgSearchQuery] = useState('');
  const [submissionSearchQuery, setSubmissionSearchQuery] = useState('');
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const allUsers = getAllUsers();
  const allSubmissions = getAllSubmissions();

  const filteredUsers = allUsers.filter(user => {
    const query = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query)
    );
  });

  const handleDeleteUser = () => {
    if (userToDelete && currentUser) {
      deleteUser(userToDelete.id);
      toast.success(`Đã xóa người dùng ${userToDelete.name}`);
      
      // Log activity
      addActivity({
        userId: currentUser.id,
        type: 'user_delete',
        description: `Xoá người dùng`,
        metadata: {
          targetUserId: userToDelete.id,
          targetUserName: userToDelete.name,
        },
      });
      
      setUserToDelete(null);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Shield className="w-4 h-4" />;
      case 'teacher':
        return <GraduationCap className="w-4 h-4" />;
      case 'student':
        return <UserCircle className="w-4 h-4" />;
      default:
        return <UserCircle className="w-4 h-4" />;
    }
  };

  const getRoleBadgeVariant = (role: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (role) {
      case 'admin':
        return 'destructive';
      case 'teacher':
        return 'default';
      case 'student':
        return 'secondary';
      default:
        return 'outline';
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

  // Check if user is online
  const onlineUsers = getOnlineUsers();
  const isUserOnline = (userId: string) => {
    return onlineUsers.some(u => u.id === userId);
  };

  const usersByRole = {
    admin: allUsers.filter(u => u.role === 'admin').length,
    teacher: allUsers.filter(u => u.role === 'teacher').length,
    student: allUsers.filter(u => u.role === 'student').length,
  };

  const filteredOrganizations = organizations.filter(org => {
    const query = orgSearchQuery.toLowerCase();
    return (
      org.name.toLowerCase().includes(query) ||
      org.description.toLowerCase().includes(query)
    );
  });

  const getTeacherName = (teacherId: string) => {
    const teacher = allUsers.find(u => u.id === teacherId);
    return teacher ? teacher.name : 'Không xác định';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'accepted':
        return <Badge className="bg-green-600 hover:bg-green-700">AC</Badge>;
      case 'wrong_answer':
        return <Badge variant="destructive">WA</Badge>;
      case 'time_limit':
        return <Badge className="bg-orange-600 hover:bg-orange-700">TLE</Badge>;
      case 'runtime_error':
        return <Badge className="bg-purple-600 hover:bg-purple-700">RTE</Badge>;
      case 'compile_error':
        return <Badge className="bg-yellow-600 hover:bg-yellow-700">CE</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Get user info by ID
  const getUserInfo = (userId: string) => {
    return allUsers.find(u => u.id === userId);
  };

  // Get problem title by ID
  const getProblemTitle = (problemId: string) => {
    const problem = mockProblems.find(p => p.id === problemId);
    return problem ? problem.title : 'Không xác định';
  };

  // Filter submissions by search query
  const filteredSubmissions = allSubmissions
    .filter(submission => {
      // Chỉ hiển thị submission có user tồn tại
      const user = getUserInfo(submission.userId);
      return user !== undefined;
    })
    .filter(submission => {
      const query = submissionSearchQuery.toLowerCase();
      const user = getUserInfo(submission.userId);
      const problemTitle = getProblemTitle(submission.problemId);
      
      return (
        user?.name.toLowerCase().includes(query) ||
        user?.email.toLowerCase().includes(query) ||
        problemTitle.toLowerCase().includes(query)
      );
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2">Quản lý người dùng</h1>
        <p className="text-gray-600">
          Quản lý tất cả người dùng trong hệ thống
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Tổng người dùng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-8 h-8 text-gray-500" />
              <span className="text-3xl">{allUsers.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Quản trị viên</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-red-500" />
              <span className="text-3xl">{usersByRole.admin}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Giáo viên</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-indigo-500" />
              <span className="text-3xl">{usersByRole.teacher}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Học sinh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <UserCircle className="w-8 h-8 text-gray-500" />
              <span className="text-3xl">{usersByRole.student}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách người dùng</CardTitle>
          <CardDescription>
            Xem và quản lý tất cả người dùng trong hệ thống
          </CardDescription>
          <div className="pt-4">
            <Input
              placeholder="Tìm kiếm theo tên, email hoặc vai trò..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Không tìm thấy người dùng nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUsers.map((user) => {
                    const online = isUserOnline(user.id);
                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-8 h-8 rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                {getRoleIcon(user.role)}
                              </div>
                            )}
                            <span>{user.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)}>
                            {getRoleLabel(user.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={online ? 'default' : 'outline'} className={online ? 'bg-green-600' : ''}>
                            {online ? 'Đang hoạt động' : 'Đã đăng xuất'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setUserToDelete(user)}
                            disabled={user.id === currentUser?.id}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa người dùng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa người dùng <strong>{userToDelete?.name}</strong>?
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser} className="bg-red-600 hover:bg-red-700">
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Organizations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách tổ chức</CardTitle>
          <CardDescription>
            Xem và quản lý tất cả tổ chức trong hệ thống
          </CardDescription>
          <div className="pt-4">
            <Input
              placeholder="Tìm kiếm theo tên tổ chức..."
              value={orgSearchQuery}
              onChange={(e) => setOrgSearchQuery(e.target.value)}
              className="max-w-md"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên tổ chức</TableHead>
                  <TableHead>Tên người tạo</TableHead>
                  <TableHead>Ngày bắt đầu</TableHead>
                  <TableHead>Hạn đăng ký</TableHead>
                  <TableHead>Số lượng học sinh</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrganizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Không tìm thấy tổ chức nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrganizations.map((org) => {
                    return (
                      <TableRow key={org.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                              <Building2 className="w-4 h-4 text-indigo-600" />
                            </div>
                            <span>{org.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{getTeacherName(org.teacherId)}</TableCell>
                        <TableCell>{formatDate(org.startDate)}</TableCell>
                        <TableCell>{formatDate(org.registrationDeadline)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span>{org.studentIds.length}</span>
                            <span className="text-gray-400">/</span>
                            <span>{org.maxStudents}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Submissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách bài tập được nộp</CardTitle>
          <CardDescription>
            Xem tất cả các bài nộp từ giáo viên và học sinh
          </CardDescription>
          <div className="pt-4 flex items-center gap-4">
            <Input
              placeholder="Tìm kiếm theo tên, email..."
              value={submissionSearchQuery}
              onChange={(e) => setSubmissionSearchQuery(e.target.value)}
              className="max-w-md"
            />
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                const data = localStorage.getItem('cpp_judge_submissions');
                console.log('=== DEBUG SUBMISSIONS ===');
                console.log('Raw data:', data);
                if (data) {
                  const parsed = JSON.parse(data);
                  console.log('Parsed data:', parsed);
                  console.log('User IDs:', Object.keys(parsed));
                  Object.keys(parsed).forEach(userId => {
                    console.log(`User ${userId}:`, parsed[userId].length, 'submissions');
                  });
                }
                console.log('Current state:', allSubmissions.length, 'submissions');
                console.log('========================');
                toast.info(`Kiểm tra console để xem chi tiết (${allSubmissions.length} submissions)`);
              }}
            >
              Debug ({allSubmissions.length})
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên người nộp</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>AC/WR</TableHead>
                  <TableHead>Điểm</TableHead>
                  <TableHead>Thời gian chạy</TableHead>
                  <TableHead>Dung lượng</TableHead>
                  <TableHead>Ngày nộp bài</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      Không tìm thấy bài nộp nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubmissions.map((submission) => {
                    const user = getUserInfo(submission.userId)!; // Đã filter nên chắc chắn có user
                    return (
                      <TableRow key={submission.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-8 h-8 rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                                {getRoleIcon(user.role)}
                              </div>
                            )}
                            <span>{user.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(user.role)}>
                            {getRoleLabel(user.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(submission.status)}
                        </TableCell>
                        <TableCell>
                          <span>{submission.score}/100</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <span className="text-sm">{submission.executionTime.toFixed(4)}s</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <HardDrive className="w-3.5 h-3.5 text-gray-400" />
                            <span className="text-sm">{submission.memory.toFixed(2)}MB</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">{formatDateTime(submission.submittedAt)}</span>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}