import { useState, useMemo } from 'react';
import { Trophy, Calendar, Clock, Users, Plus, Search, Filter, Play, Edit, Trash2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { useAuth } from '../contexts/AuthContext';
import { useContests } from '../contexts/ContestsContext';
import { useOrganizations } from '../contexts/OrganizationsContext';
import { Contest } from '../types';

interface ContestsPageProps {
  onCreateContest: () => void;
  onEditContest: (contest: Contest) => void;
  onViewContest: (contest: Contest) => void;
  onJoinContest?: (contest: Contest) => void;
}

export function ContestsPage({ onCreateContest, onEditContest, onViewContest, onJoinContest }: ContestsPageProps) {
  const { user } = useAuth();
  const { contests, deleteContest, joinContest } = useContests();
  const { organizations } = useOrganizations();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<Contest | null>(null);

  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (now < start) return 'upcoming';
    if (now > end) return 'ended';
    return 'ongoing';
  };

  // Filter contests based on user role
  const visibleContests = useMemo(() => {
    if (!user) return [];

    return contests.filter(contest => {
      // Admin sees all contests
      if (user.role === 'admin') return true;

      // Teacher sees their own contests and public contests
      if (user.role === 'teacher') {
        return contest.createdBy === user.id || 
               !contest.organizationId ||
               (contest.organizationId && user.organizationIds?.includes(contest.organizationId));
      }

      // Student sees public contests and contests from their organizations
      if (user.role === 'student') {
        return !contest.organizationId || 
               (contest.organizationId && user.organizationIds?.includes(contest.organizationId));
      }

      return false;
    });
  }, [contests, user]);

  // Apply filters
  const filteredContests = useMemo(() => {
    return visibleContests.filter(contest => {
      const matchesSearch = !searchQuery || 
        contest.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contest.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const status = getContestStatus(contest);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [visibleContests, searchQuery, statusFilter]);

  const handleDelete = (contest: Contest) => {
    deleteContest(contest.id);
    setDeleteConfirm(null);
  };

  const handleJoinContest = (contest: Contest) => {
    if (user) {
      joinContest(contest.id, user.id);
    }
  };

  const canEdit = (contest: Contest) => {
    return user?.role === 'admin' || contest.createdBy === user?.id;
  };

  const isParticipant = (contest: Contest) => {
    return contest.participants.includes(user?.id || '');
  };

  const getStatusBadge = (contest: Contest) => {
    const status = getContestStatus(contest);
    const variants = {
      upcoming: { variant: 'secondary' as const, label: 'Sắp diễn ra', color: 'text-blue-600' },
      ongoing: { variant: 'default' as const, label: 'Đang diễn ra', color: 'text-green-600' },
      ended: { variant: 'outline' as const, label: 'Đã kết thúc', color: 'text-gray-600' },
    };
    return <Badge variant={variants[status].variant}>{variants[status].label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDuration = (start: string, end: string) => {
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-2">Bài kiểm tra</h1>
          <p className="text-gray-600">
            {user?.role === 'student' 
              ? 'Tham gia các bài kiểm tra và thể hiện kỹ năng của bạn'
              : 'Quản lý và tạo bài kiểm tra cho học sinh'
            }
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <Button onClick={onCreateContest}>
            <Plus className="w-4 h-4 mr-2" />
            Tạo bài kiểm tra
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Tìm kiếm bài kiểm tra..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="upcoming">Sắp diễn ra</SelectItem>
                <SelectItem value="ongoing">Đang diễn ra</SelectItem>
                <SelectItem value="ended">Đã kết thúc</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      {/* Contests List */}
      {filteredContests.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-gray-500">
              <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
              {visibleContests.length === 0 ? (
                <p>Chưa có bài kiểm tra nào</p>
              ) : (
                <p>Không tìm thấy bài kiểm tra nào phù hợp</p>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredContests.map((contest) => {
            const status = getContestStatus(contest);
            const organization = contest.organizationId 
              ? organizations.find(o => o.id === contest.organizationId)
              : null;

            return (
              <Card key={contest.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <Trophy className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                        <h3 className="truncate">{contest.title}</h3>
                        {getStatusBadge(contest)}
                        {isParticipant(contest) && (
                          <Badge variant="outline" className="bg-green-50">
                            Đã tham gia
                          </Badge>
                        )}
                      </div>

                      <p className="text-gray-600 mb-4 line-clamp-2">{contest.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <div>
                            <p className="text-xs text-gray-500">Bắt đầu</p>
                            <p>{formatDate(contest.startTime)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <div>
                            <p className="text-xs text-gray-500">Thời lượng</p>
                            <p>{getDuration(contest.startTime, contest.endTime)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <Users className="w-4 h-4" />
                          <div>
                            <p className="text-xs text-gray-500">Thí sinh</p>
                            <p>{contest.participants.length} người</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <Trophy className="w-4 h-4" />
                          <div>
                            <p className="text-xs text-gray-500">Số bài</p>
                            <p>{contest.customProblems?.length || contest.problemIds.length} bài</p>
                          </div>
                        </div>
                      </div>

                      {organization && (
                        <div className="mt-3">
                          <Badge variant="outline" className="bg-blue-50">
                            {organization.name}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {status === 'ongoing' || status === 'ended' ? (
                        <Button
                          onClick={() => {
                            // When clicking "Vào thi", join the contest directly
                            if (status === 'ongoing' && onJoinContest) {
                              onJoinContest(contest);
                            } else {
                              onViewContest(contest);
                            }
                          }}
                          variant={status === 'ongoing' ? 'default' : 'outline'}
                        >
                          {status === 'ongoing' ? (
                            <>
                              <Play className="w-4 h-4 mr-2" />
                              Vào thi
                            </>
                          ) : (
                            <>
                              <Eye className="w-4 h-4 mr-2" />
                              Xem
                            </>
                          )}
                        </Button>
                      ) : !isParticipant(contest) && user?.role === 'student' ? (
                        <Button onClick={() => handleJoinContest(contest)}>
                          Đăng ký
                        </Button>
                      ) : (
                        <Button variant="outline" disabled>
                          Sắp bắt đầu
                        </Button>
                      )}

                      {canEdit(contest) && (
                        <>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => onEditContest(contest)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setDeleteConfirm(contest)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa bài kiểm tra "{deleteConfirm?.title}"?
              Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}