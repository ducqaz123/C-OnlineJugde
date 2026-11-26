import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Trophy, Clock, Award, Code, CheckCircle2, XCircle, Users, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { useAuth } from '../contexts/AuthContext';
import { useContests } from '../contexts/ContestsContext';
import { useProblems } from '../contexts/ProblemsContext';
import { Contest, Problem } from '../types';
import { StudentContestProgress } from './StudentContestProgress';

interface ContestDetailPageProps {
  contest: Contest;
  onBack: () => void;
  onSelectProblem: (problem: Problem) => void;
}

export function ContestDetailPage({ contest, onBack, onSelectProblem }: ContestDetailPageProps) {
  const { user, getAllUsers } = useAuth();
  const { getLeaderboard, getContestSubmissions, joinContest } = useContests();
  const { problems } = useProblems();
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Auto-join for students/teachers in the organization
  const isInOrganization = contest.organizationId && user?.organizationIds?.includes(contest.organizationId);
  const isJoined = contest.participants.includes(user?.id || '') || isInOrganization;

  // Auto-join if user is in the organization and hasn't joined yet
  useEffect(() => {
    if (user && isInOrganization && !contest.participants.includes(user.id)) {
      joinContest(contest.id, user.id);
    }
  }, [user, isInOrganization, contest.id, contest.participants, joinContest]);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const contestProblems = useMemo(() => {
    // Use custom problems if available, otherwise use problemIds
    if (contest.customProblems && contest.customProblems.length > 0) {
      return contest.customProblems;
    }
    return contest.problemIds
      .map(id => problems.find(p => p.id === id))
      .filter(Boolean) as Problem[];
  }, [contest.customProblems, contest.problemIds, problems]);

  const leaderboard = useMemo(() => {
    const board = getLeaderboard(contest.id);
    const allUsers = getAllUsers();
    
    return board.map((entry, index) => {
      const userInfo = allUsers.find(u => u.id === entry.userId);
      return {
        ...entry,
        rank: index + 1,
        name: userInfo?.name || 'Unknown User',
      };
    });
  }, [contest.id, getLeaderboard, getAllUsers]);

  const userSubmissions = useMemo(() => {
    if (!user) return [];
    return getContestSubmissions(contest.id, user.id);
  }, [contest.id, user, getContestSubmissions]);

  const userProgress = useMemo(() => {
    const solvedProblems = new Set(
      userSubmissions
        .filter(s => s.status === 'accepted')
        .map(s => s.problemId)
    );
    return {
      solved: solvedProblems.size,
      total: contestProblems.length,
      percentage: contestProblems.length > 0 
        ? Math.round((solvedProblems.size / contestProblems.length) * 100)
        : 0,
    };
  }, [userSubmissions, contestProblems]);

  const getContestStatus = () => {
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (currentTime < start) return 'upcoming';
    if (currentTime > end) return 'ended';
    return 'ongoing';
  };

  const getTimeRemaining = () => {
    const status = getContestStatus();
    const targetTime = status === 'upcoming' 
      ? new Date(contest.startTime)
      : new Date(contest.endTime);
    
    const diff = targetTime.getTime() - currentTime.getTime();
    if (diff <= 0) return null;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds, status };
  };

  const timeRemaining = getTimeRemaining();
  const status = getContestStatus();

  const isProblemSolved = (problemId: string) => {
    return userSubmissions.some(
      s => s.problemId === problemId && s.status === 'accepted'
    );
  };

  const getProblemAttempts = (problemId: string) => {
    return userSubmissions.filter(s => s.problemId === problemId).length;
  };

  const canParticipate = status === 'ongoing' && isJoined;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1>{contest.title}</h1>
            {status === 'upcoming' && <Badge variant="secondary">Sắp diễn ra</Badge>}
            {status === 'ongoing' && <Badge variant="default">Đang diễn ra</Badge>}
            {status === 'ended' && <Badge variant="outline">Đã kết thúc</Badge>}
          </div>
          <p className="text-gray-600 mt-1">{contest.description}</p>
        </div>
      </div>

      {/* Contest Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="flex items-center gap-3">
              <Calendar className="w-8 h-8 text-indigo-600" />
              <div>
                <p className="text-sm text-gray-600">Bắt đầu</p>
                <p className="mt-1">
                  {new Date(contest.startTime).toLocaleString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Kết thúc</p>
                <p className="mt-1">
                  {new Date(contest.endTime).toLocaleString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Thí sinh</p>
                <p className="mt-1">{contest.participants.length} người</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Code className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Số bài tập</p>
                <p className="mt-1">{contestProblems.length} bài</p>
              </div>
            </div>
          </div>

          {timeRemaining && (
            <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  {timeRemaining.status === 'upcoming' ? 'Bắt đầu sau:' : 'Thời gian còn lại:'}
                </span>
                <span className="text-xl tabular-nums">
                  {String(timeRemaining.hours).padStart(2, '0')}:
                  {String(timeRemaining.minutes).padStart(2, '0')}:
                  {String(timeRemaining.seconds).padStart(2, '0')}
                </span>
              </div>
            </div>
          )}

          {isJoined && user?.role === 'student' && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Tiến độ của bạn</span>
                <span className="text-sm">
                  {userProgress.solved}/{userProgress.total} bài
                </span>
              </div>
              <Progress value={userProgress.percentage} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="problems" className="space-y-4">
        <TabsList>
          <TabsTrigger value="problems">Bài tập</TabsTrigger>
          <TabsTrigger value="leaderboard">Bảng xếp hạng</TabsTrigger>
          {(user?.role === 'teacher' || user?.role === 'admin') && (
            <TabsTrigger value="participants">Quản lý thí sinh</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="problems" className="space-y-4">
          {status === 'upcoming' && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <p className="text-center text-blue-800">
                  Bài kiểm tra chưa bắt đầu. Vui lòng chờ đến giờ thi để làm bài.
                </p>
              </CardContent>
            </Card>
          )}

          {contestProblems.map((problem, index) => {
            const solved = isProblemSolved(problem.id);
            const attempts = getProblemAttempts(problem.id);
            const hasFailed = attempts > 0 && !solved;

            return (
              <Card 
                key={problem.id} 
                className={`hover:shadow-md transition-shadow ${
                  solved ? 'bg-green-50 border-green-200' : 
                  hasFailed ? 'bg-red-50 border-red-200' : ''
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 ${
                        solved ? 'bg-green-600 text-white' : 
                        hasFailed ? 'bg-red-600 text-white' : 
                        'bg-indigo-100 text-indigo-600'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="truncate">{problem.title}</h3>
                          {solved && (
                            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          )}
                          {hasFailed && (
                            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <Badge
                            className={
                              problem.difficulty === 'easy'
                                ? 'bg-green-100 text-green-700'
                                : problem.difficulty === 'medium'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                            }
                          >
                            {problem.difficulty === 'easy' ? 'Dễ' : problem.difficulty === 'medium' ? 'Trung bình' : 'Khó'}
                          </Badge>
                          <Badge variant="outline">{problem.category}</Badge>
                          <span className="text-sm text-gray-600">
                            {problem.timeLimit}s / {problem.memoryLimit}MB
                          </span>
                          {attempts > 0 && (
                            <span className="text-sm text-gray-600">
                              {attempts} lần nộp
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => onSelectProblem(problem)}
                      disabled={status === 'upcoming'}
                      className={solved ? 'bg-green-600 hover:bg-green-700' : ''}
                    >
                      {status === 'ended' ? 'Xem' : status === 'upcoming' ? 'Chưa bắt đầu' : solved ? 'Làm lại' : 'Giải'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        <TabsContent value="leaderboard">
          <Card>
            <CardHeader>
              <CardTitle>Bảng xếp hạng</CardTitle>
            </CardHeader>
            <CardContent>
              {leaderboard.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Trophy className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Chưa có ai nộp bài</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.userId}
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        entry.userId === user?.id ? 'bg-indigo-50 border-indigo-200' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 flex-shrink-0">
                        {entry.rank <= 3 ? (
                          <Award
                            className={`w-6 h-6 ${
                              entry.rank === 1
                                ? 'text-yellow-600'
                                : entry.rank === 2
                                ? 'text-gray-400'
                                : 'text-orange-600'
                            }`}
                          />
                        ) : (
                          <span>#{entry.rank}</span>
                        )}
                      </div>

                      <Avatar className="w-10 h-10">
                        <AvatarFallback>
                          {entry.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <p className="truncate">{entry.name}</p>
                        <p className="text-sm text-gray-600">
                          {entry.solvedCount}/{contestProblems.length} bài • {entry.totalTime.toFixed(0)}ms
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xl">{entry.score}</p>
                        <p className="text-xs text-gray-500">điểm</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Participants Tab - For Teachers and Admins */}
        {(user?.role === 'teacher' || user?.role === 'admin') && (
          <TabsContent value="participants" className="space-y-4">
            {/* Statistics Overview */}
            {contest.participants.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <Users className="w-8 h-8 mx-auto text-indigo-600 mb-2" />
                      <p className="text-2xl font-bold">{contest.participants.length}</p>
                      <p className="text-sm text-gray-600">Tổng thí sinh</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <Clock className="w-8 h-8 mx-auto text-green-600 mb-2" />
                      <p className="text-2xl font-bold">
                        {contest.participants.filter(pid => {
                          const subs = getContestSubmissions(contest.id, pid);
                          const lastSub = subs.length > 0
                            ? subs.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0]
                            : null;
                          return lastSub && status === 'ongoing' && 
                            (currentTime.getTime() - new Date(lastSub.submittedAt).getTime()) < 5 * 60 * 1000;
                        }).length}
                      </p>
                      <p className="text-sm text-gray-600">Đang làm bài</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <CheckCircle2 className="w-8 h-8 mx-auto text-green-600 mb-2" />
                      <p className="text-2xl font-bold">
                        {contest.participants.filter(pid => {
                          const subs = getContestSubmissions(contest.id, pid);
                          const solved = new Set(subs.filter(s => s.status === 'accepted').map(s => s.problemId));
                          return solved.size === contestProblems.length;
                        }).length}
                      </p>
                      <p className="text-sm text-gray-600">Hoàn thành</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <Code className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                      <p className="text-2xl font-bold">
                        {contest.participants.reduce((total, pid) => {
                          return total + getContestSubmissions(contest.id, pid).length;
                        }, 0)}
                      </p>
                      <p className="text-sm text-gray-600">Tổng submissions</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Participants List */}
            <Card>
              <CardHeader>
                <CardTitle>Danh sách thí sinh ({contest.participants.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {contest.participants.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Chưa có thí sinh nào</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {contest.participants.map((participantId) => {
                      const participant = getAllUsers().find(u => u.id === participantId);
                      if (!participant) return null;

                      const participantSubmissions = getContestSubmissions(contest.id, participantId);

                      // Check if currently active (submitted in last 5 minutes)
                      const lastSubmission = participantSubmissions.length > 0
                        ? participantSubmissions.sort((a, b) => 
                            new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
                          )[0]
                        : null;
                      
                      const isActive = lastSubmission && status === 'ongoing'
                        ? (currentTime.getTime() - new Date(lastSubmission.submittedAt).getTime()) < 5 * 60 * 1000
                        : false;

                      return (
                        <StudentContestProgress
                          key={participantId}
                          student={participant}
                          contestProblems={contestProblems}
                          submissions={participantSubmissions}
                          isActive={isActive}
                          currentTime={currentTime}
                        />
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
