import { useState } from 'react';
import { 
  Plus, 
  Users, 
  Calendar, 
  Trash2, 
  UserPlus, 
  Search,
  Check,
  X,
  Clock,
  BookOpen,
  ChevronRight,
  Eye,
  CheckCircle2,
  Mail
} from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAuth } from '../contexts/AuthContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { useContests } from '../contexts/ContestsContext';
import { mockUsers } from '../lib/mockData';
import { toast } from 'sonner';
import { Organization } from '../types';
import { OrganizationDetailPage } from './OrganizationDetailPage';
import { ScrollArea } from './ui/scroll-area';

interface OrganizationsPageProps {
  onCreateProblem?: (organizationId: string, organization: Organization) => void;
  onEditProblem?: (problem: any) => void;
  onSelectProblem?: (problem: any) => void;
  selectedOrganization?: Organization | null;
  onOrganizationChange?: (organization: Organization | null) => void;
  onSelectContest?: (contest: any) => void;
}

export function OrganizationsPage({ 
  onCreateProblem, 
  onEditProblem,
  onSelectProblem, 
  selectedOrganization: initialSelectedOrg,
  onOrganizationChange,
  onSelectContest
}: OrganizationsPageProps) {
  const { user, getAllUsers } = useAuth();
  const { 
    organizations, 
    joinRequests, 
    createOrganization, 
    deleteOrganization,
    createJoinRequest,
    approveJoinRequest,
    rejectJoinRequest
  } = useOrganizations();
  const { contests, deleteContest } = useContests();
  
  const allUsers = getAllUsers();
  
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(initialSelectedOrg || null);
  const [deleteDialog, setDeleteDialog] = useState<Organization | null>(null);
  const [studentsListDialog, setStudentsListDialog] = useState<Organization | null>(null);

  // Update parent component when selectedOrganization changes
  const handleSelectOrganization = (org: Organization | null) => {
    setSelectedOrganization(org);
    onOrganizationChange?.(org);
  };

  // Teacher view
  const myOrgs = organizations.filter(org => org.teacherId === user?.id);
  
  // Student view - organizations not yet joined
  const availableOrgs = organizations.filter(org => 
    !org.studentIds.includes(user?.id || '')
  );

  const myStudentOrgs = organizations.filter(org => 
    org.studentIds.includes(user?.id || '')
  );

  const handleCreateOrg = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const startDate = formData.get('startDate') as string;
    const registrationDeadline = formData.get('registrationDeadline') as string;
    const maxStudents = parseInt(formData.get('maxStudents') as string);
    
    createOrganization({
      name,
      description,
      teacherId: user?.id || '',
      startDate,
      registrationDeadline,
      maxStudents,
    });
    toast.success(`Tạo tổ chức "${name}" thành công!`);
    setIsCreateDialogOpen(false);
  };

  const handleAddStudent = (orgId: string, email: string) => {
    toast.success('Đã thêm học sinh vào tổ chức!');
  };

  const handleJoinRequest = (orgId: string, orgName: string) => {
    createJoinRequest(orgId, user?.id || '');
    toast.success(`Đã gửi yêu cầu tham gia "${orgName}"!`);
  };

  const handleApproveRequest = (requestId: string, studentName: string) => {
    approveJoinRequest(requestId);
    toast.success(`Đã chấp nhận ${studentName} vào lớp!`);
  };

  const handleRejectRequest = (requestId: string, studentName: string) => {
    rejectJoinRequest(requestId);
    toast.success(`Đã từ chối yêu cầu của ${studentName}`);
  };

  const handleDeleteOrganization = () => {
    if (!deleteDialog) return;
    
    // Xóa tất cả các contest liên quan đến tổ chức này
    const orgContests = contests.filter(c => c.organizationId === deleteDialog.id);
    orgContests.forEach(contest => {
      deleteContest(contest.id);
    });
    
    // Xóa tổ chức
    deleteOrganization(deleteDialog.id);
    toast.success(`Đã xóa tổ chức "${deleteDialog.name}" và ${orgContests.length} cuộc thi liên quan`);
    setDeleteDialog(null);
  };

  const getPendingRequestsForOrg = (orgId: string) => {
    return joinRequests.filter(req => req.organizationId === orgId && req.status === 'pending');
  };

  const hasRequestedToJoin = (orgId: string) => {
    return joinRequests.some(req => 
      req.organizationId === orgId && 
      req.studentId === user?.id &&
      req.status === 'pending'
    );
  };

  const filteredAvailableOrgs = availableOrgs.filter(org =>
    org.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Show detail page if an organization is selected (for both teacher and student)
  if (selectedOrganization) {
    return (
      <OrganizationDetailPage
        organization={selectedOrganization}
        onBack={() => handleSelectOrganization(null)}
        onCreateProblem={user?.role === 'teacher' ? onCreateProblem : undefined}
        onEditProblem={user?.role === 'teacher' ? onEditProblem : undefined}
        onSelectProblem={onSelectProblem}
        onSelectContest={onSelectContest}
      />
    );
  }

  // Teacher View
  if (user?.role === 'teacher') {
    const totalPendingRequests = joinRequests.filter(req => 
      myOrgs.some(org => org.id === req.organizationId) && 
      req.status === 'pending'
    ).length;

    return (
      <>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2>Quản lý tổ chức</h2>
              <p className="text-gray-600">Tạo và quản lý các lớp học của bạn</p>
            </div>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Tạo tổ chức mới
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tạo tổ chức mới</DialogTitle>
                  <DialogDescription>
                    Tạo một lớp học hoặc nhóm học sinh mới
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateOrg} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Tên tổ chức</Label>
                    <Input id="name" name="name" placeholder="Ví dụ: Lớp C++ Cơ Bản K67" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Mô tả</Label>
                    <Textarea id="description" name="description" placeholder="Mô tả về tổ chức..." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Ngày bắt đầu</Label>
                    <Input id="startDate" name="startDate" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="registrationDeadline">Hạn đăng ký</Label>
                    <Input id="registrationDeadline" name="registrationDeadline" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxStudents">Số lượng học sinh tối đa</Label>
                    <Input id="maxStudents" name="maxStudents" type="number" required />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                      Hủy
                    </Button>
                    <Button type="submit">Tạo</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Tabs defaultValue="organizations" className="w-full">
            <TabsList>
              <TabsTrigger value="organizations">
                Tổ chức của tôi ({myOrgs.length})
              </TabsTrigger>
              <TabsTrigger value="requests">
                Yêu cầu tham gia
                {totalPendingRequests > 0 && (
                  <Badge className="ml-2 bg-red-500">{totalPendingRequests}</Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="organizations" className="mt-6">
              {myOrgs.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <h3 className="mb-2">Chưa có tổ chức nào</h3>
                    <p className="text-gray-600 mb-4">Tạo tổ chức đầu tiên của bạn</p>
                    <Button onClick={() => setIsCreateDialogOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Tạo tổ chức
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {myOrgs.map((org) => {
                    const students = allUsers.filter(u => org.studentIds.includes(u.id));
                    const pendingRequests = getPendingRequestsForOrg(org.id);
                    
                    return (
                      <Card key={org.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <CardTitle>{org.name}</CardTitle>
                                {pendingRequests.length > 0 && (
                                  <Badge variant="destructive">{pendingRequests.length} yêu cầu</Badge>
                                )}
                              </div>
                              <CardDescription className="mt-2">{org.description}</CardDescription>
                            </div>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => setDeleteDialog(org)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Users className="w-4 h-4" />
                              <span>{org.studentIds.length}/{org.maxStudents} học sinh</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>{new Date(org.startDate).toLocaleDateString('vi-VN')}</span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm">
                            <p className="text-gray-600">Hạn đăng ký</p>
                            <p className="text-blue-700">{new Date(org.registrationDeadline).toLocaleDateString('vi-VN')}</p>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-sm">Danh sách học sinh ({students.length})</h4>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setStudentsListDialog(org)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                Xem
                              </Button>
                            </div>
                            
                            <div className="space-y-2 max-h-32 overflow-y-auto">
                              {students.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-4">
                                  Chưa có học sinh nào
                                </p>
                              ) : (
                                students.slice(0, 3).map((student) => (
                                  <div key={student.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs">
                                      {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="truncate">{student.name}</p>
                                    </div>
                                  </div>
                                ))
                              )}
                              {students.length > 3 && (
                                <p className="text-xs text-gray-500 text-center pt-1">
                                  +{students.length - 3} học sinh khác
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="pt-4 border-t">
                            <Button 
                              variant="outline" 
                              className="w-full"
                              onClick={() => handleSelectOrganization(org)}
                            >
                              <ChevronRight className="w-4 h-4 mr-2" />
                              Xem chi tiết tổ chức
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="requests" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Yêu cầu tham gia</CardTitle>
                  <CardDescription>Duyệt các yêu cầu tham gia từ học sinh</CardDescription>
                </CardHeader>
                <CardContent>
                  {joinRequests.filter(req => 
                    myOrgs.some(org => org.id === req.organizationId)
                  ).length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Chưa có yêu cầu nào</p>
                  ) : (
                    <div className="space-y-3">
                      {joinRequests
                        .filter(req => myOrgs.some(org => org.id === req.organizationId))
                        .map((request) => {
                          const student = allUsers.find(u => u.id === request.studentId);
                          const org = organizations.find(o => o.id === request.organizationId);
                          
                          return (
                            <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <p>{student?.name}</p>
                                  {request.status === 'pending' && (
                                    <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                                      <Clock className="w-3 h-3 mr-1" />
                                      Chờ duyệt
                                    </Badge>
                                  )}
                                  {request.status === 'approved' && (
                                    <Badge variant="outline" className="text-green-600 border-green-600">
                                      <Check className="w-3 h-3 mr-1" />
                                      Đã chấp nhận
                                    </Badge>
                                  )}
                                  {request.status === 'rejected' && (
                                    <Badge variant="outline" className="text-red-600 border-red-600">
                                      <X className="w-3 h-3 mr-1" />
                                      Đã từ chối
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-600">{student?.email}</p>
                                <p className="text-sm text-gray-600">Tổ chức: {org?.name}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(request.requestedAt).toLocaleString('vi-VN')}
                                </p>
                              </div>
                              
                              {request.status === 'pending' && (
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="text-green-600 border-green-600 hover:bg-green-50"
                                    onClick={() => handleApproveRequest(request.id, student?.name || '')}
                                  >
                                    <Check className="w-4 h-4 mr-1" />
                                    Chấp nhận
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    className="text-red-600 border-red-600 hover:bg-red-50"
                                    onClick={() => handleRejectRequest(request.id, student?.name || '')}
                                  >
                                    <X className="w-4 h-4 mr-1" />
                                    Từ chối
                                  </Button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!deleteDialog} onOpenChange={(open) => !open && setDeleteDialog(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận xóa tổ chức</AlertDialogTitle>
              <AlertDialogDescription>
                Bạn có chắc chắn muốn xóa tổ chức <strong>"{deleteDialog?.name}"</strong>?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
              <p className="text-sm text-gray-600 mb-2">Hành động này sẽ:</p>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                <li>Xóa tất cả thông tin tổ chức</li>
                <li>Xóa các yêu cầu tham gia đang chờ</li>
                <li>Xóa tất cả các cuộc thi liên quan</li>
                <li>Không thể hoàn tác</li>
              </ul>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteOrganization}
                className="bg-red-600 hover:bg-red-700"
              >
                Xóa tổ chức
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Students List Dialog */}
        <Dialog open={!!studentsListDialog} onOpenChange={(open) => !open && setStudentsListDialog(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Danh sách học sinh - {studentsListDialog?.name}</DialogTitle>
              <DialogDescription>
                {allUsers.filter(u => studentsListDialog?.studentIds.includes(u.id)).length} học sinh đã tham gia
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[500px] pr-4">
              <div className="space-y-3">
                {studentsListDialog && allUsers.filter(u => studentsListDialog?.studentIds.includes(u.id)).length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="text-gray-500">Chưa có học sinh nào</p>
                  </div>
                ) : (
                  studentsListDialog && allUsers
                    .filter(u => studentsListDialog.studentIds.includes(u.id))
                    .map((student, index) => (
                      <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white">
                            <span>
                              {student.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                            </span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{student.name}</p>
                              {index < 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  Top {index + 1}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                              <Mail className="w-3 h-3" />
                              <span>{student.email}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span className="font-medium">{student.stats?.totalSolved || 0} bài</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            Độ chính xác: {student.stats?.accuracy || 0}%
                          </p>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // Student View
  return (
    <div className="space-y-6">
      <div>
        <h2>Tổ chức</h2>
        <p className="text-gray-600">Tham gia các lớp học và tổ chức</p>
      </div>

      <Tabs defaultValue="my-orgs" className="w-full">
        <TabsList>
          <TabsTrigger value="my-orgs">
            Lớp của tôi ({myStudentOrgs.length})
          </TabsTrigger>
          <TabsTrigger value="discover">
            Khám phá ({availableOrgs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-orgs" className="mt-6">
          {myStudentOrgs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="mb-2">Chưa tham gia tổ chức nào</h3>
                <p className="text-gray-600 mb-4">Khám phá và tham gia các lớp học</p>
                <Button onClick={() => {
                  const tabButton = document.querySelector('[value="discover"]') as HTMLButtonElement;
                  tabButton?.click();
                }}>
                  <Search className="w-4 h-4 mr-2" />
                  Khám phá tổ chức
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {myStudentOrgs.map((org) => {
                const teacher = allUsers.find(u => u.id === org.teacherId);
                
                return (
                  <Card key={org.id}>
                    <CardHeader>
                      <CardTitle>{org.name}</CardTitle>
                      <CardDescription>{org.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{org.studentIds.length} học sinh</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(org.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Giáo viên</p>
                        <p className="text-sm">{teacher?.name}</p>
                      </div>

                      <div className="pt-4 border-t">
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => handleSelectOrganization(org)}
                        >
                          <BookOpen className="w-4 h-4 mr-2" />
                          Xem bài tập
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="discover" className="mt-6">
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm tổ chức..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredAvailableOrgs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Search className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <h3 className="mb-2">Không tìm thấy tổ chức nào</h3>
                <p className="text-gray-600">Thử tìm kiếm với từ khóa khác</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredAvailableOrgs.map((org) => {
                const teacher = allUsers.find(u => u.id === org.teacherId);
                const hasRequested = hasRequestedToJoin(org.id);
                
                return (
                  <Card key={org.id}>
                    <CardHeader>
                      <CardTitle>{org.name}</CardTitle>
                      <CardDescription>{org.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{org.studentIds.length} học sinh</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(org.createdAt).toLocaleDateString('vi-VN')}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">Giáo viên</p>
                        <p className="text-sm">{teacher?.name}</p>
                      </div>

                      <Button 
                        className="w-full" 
                        disabled={hasRequested}
                        onClick={() => handleJoinRequest(org.id, org.name)}
                      >
                        {hasRequested ? (
                          <>
                            <Clock className="w-4 h-4 mr-2" />
                            Đã gửi yêu cầu
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Yêu cầu tham gia
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}