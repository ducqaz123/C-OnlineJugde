import { ReactNode } from 'react';
import { 
  Home, 
  Code, 
  FileText, 
  Users, 
  GraduationCap, 
  Trophy, 
  BookOpen, 
  Shield, 
  LogOut,
  Settings,
  Bell,
  User
} from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import cppLogo from 'figma:asset/d4518a8e97756b2f5e6e96e7a5d1c471a013c1d9.png';

type PageType = 'dashboard' | 'problems' | 'submissions' | 'organizations' | 'contests' | 'learning-path' | 'ranking' | 'admin';

interface LayoutProps {
  children: ReactNode;
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
}

export function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { user, logout } = useAuth();
  const { getUnreadCount } = useNotifications();

  if (!user) return null;
  
  const unreadCount = getUnreadCount(user.id);

  const getNavItems = () => {
    const common = [
      { id: 'dashboard', label: 'Trang chủ', icon: Home },
      { id: 'problems', label: 'Bài tập', icon: FileText },
    ];

    if (user.role === 'admin') {
      return [
        ...common,
        { id: 'users', label: 'Người dùng', icon: Users },
        { id: 'cheat-detection', label: 'Phát hiện gian lận', icon: Shield },
      ];
    }

    if (user.role === 'teacher') {
      return [
        ...common,
        { id: 'organizations', label: 'Tổ chức', icon: Users },
        { id: 'contests', label: 'Bài kiểm tra', icon: Trophy },
        { id: 'cheat-detection', label: 'Phát hiện gian lận', icon: Shield },
      ];
    }

    // student
    return [
      ...common,
      { id: 'organizations', label: 'Tổ chức', icon: Users },
      { id: 'learning-path', label: 'Lộ trình học', icon: BookOpen },
      { id: 'submissions', label: 'Bài nộp của tôi', icon: FileText },
    ];
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <img src={cppLogo} alt="C++ OJ Logo" className="w-10 h-10 rounded-lg object-contain" />
            <div>
              <h1 className="text-xl">C++ OJ</h1>
              <p className="text-xs text-gray-500">Online Judge System</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative"
              onClick={() => onNavigate('notifications')}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback>
                      {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden md:block">
                    <div className="text-sm">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.role}</div>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>Tài khoản</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onNavigate('profile')}>
                  <User className="w-4 h-4 mr-2" />
                  Thông tin cá nhân
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onNavigate('settings')}>
                  <Settings className="w-4 h-4 mr-2" />
                  Cài đặt
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}