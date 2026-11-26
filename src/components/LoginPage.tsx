import { useState } from 'react';
import { Code2, LogIn, UserPlus, KeyRound, Eye, EyeOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { useAuth } from '../contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { UserRole } from '../types';
import { toast } from 'sonner@2.0.3';
import cppLogo from 'figma:asset/d4518a8e97756b2f5e6e96e7a5d1c471a013c1d9.png';

export function LoginPage() {
  const { login, register, resetPassword } = useAuth();

  // Tab state
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerRole, setRegisterRole] = useState<UserRole>('student');
  const [registerError, setRegisterError] = useState('');

  // Reset password state
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [resetError, setResetError] = useState('');

  // Password visibility states
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Handle login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    const success = await login(loginEmail, loginPassword);
    if (!success) {
      setLoginError('Email hoặc mật khẩu không đúng');
    } else {
      toast.success('Đăng nhập thành công!');
    }
  };

  // Handle register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError('');

    if (registerPassword.length < 6) {
      setRegisterError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    const success = await register(registerEmail, registerPassword, registerName, registerRole);
    if (success) {
      // Reset form
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterRole('student');

      // Hiển thị thông báo thành công
      toast.success('🎉 Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.');
      
      // Chuyển về tab đăng nhp
      setTimeout(() => {
        setActiveTab('login');
      }, 500);
    } else {
      setRegisterError('Email đã tồn tại trong hệ thống');
    }
  };

  // Handle send OTP
  const handleSendOtp = () => {
    if (!resetEmail) {
      setResetError('Vui lòng nhập email');
      return;
    }

    // Mock sending OTP
    toast.success(`Mã OTP đã được gửi đến ${resetEmail}`);
    setIsOtpSent(true);
    setResetError('');
  };

  // Handle reset password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');

    // Validate OTP
    if (!isOtpSent) {
      setResetError('Vui lòng gửi mã OTP trước');
      return;
    }

    if (otp.length !== 6) {
      setResetError('Mã OTP phải có 6 chữ số');
      return;
    }

    if (!/^\d+$/.test(otp)) {
      setResetError('Mã OTP chỉ được chứa số');
      return;
    }

    if (newPassword.length < 6) {
      setResetError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError('Mật khẩu xác nhận không khớp');
      return;
    }

    const success = await resetPassword(resetEmail, newPassword);
    if (success) {
      toast.success('Đặt lại mật khẩu thành công! Vui lòng đăng nhập.');
      setResetEmail('');
      setOtp('');
      setIsOtpSent(false);
      setNewPassword('');
      setConfirmPassword('');
      setIsResetDialogOpen(false);
    } else {
      setResetError('Email không tồn tại trong hệ thống');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <img src={cppLogo} className="w-20 h-20 rounded-lg object-contain" alt="Cpp Logo" />
          </div>
          <h1 className="text-3xl mb-2">C++ Online Judge</h1>
          <p className="text-gray-600">Hệ thống chấm bài C++ tự động</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Đăng nhập</TabsTrigger>
                <TabsTrigger value="register">Đăng ký</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4 mt-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email hoặc Username</Label>
                    <Input
                      id="login-email"
                      type="text"
                      placeholder="Email hoặc username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Mật khẩu</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {loginError && <p className="text-sm text-red-600">{loginError}</p>}

                  <Button type="submit" className="w-full">
                    <LogIn className="w-4 h-4 mr-2" /> Đăng nhập
                  </Button>

                  <button
                    type="button"
                    onClick={() => setIsResetDialogOpen(true)}
                    className="text-sm text-indigo-600 hover:underline w-full text-center"
                  >
                    Quên mật khẩu?
                  </button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-4 mt-4">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Họ và tên</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="Nguyễn Văn A"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="example@email.com"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Mật khẩu</Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showRegisterPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        required
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                      >
                        {showRegisterPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500">Tối thiểu 6 ký tự</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-role">Vai trò</Label>
                    <Select value={registerRole} onValueChange={(value) => setRegisterRole(value as UserRole)}>
                      <SelectTrigger id="register-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Học sinh</SelectItem>
                        <SelectItem value="teacher">Giáo viên</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {registerError && <p className="text-sm text-red-600">{registerError}</p>}

                  <Button type="submit" className="w-full">
                    <UserPlus className="w-4 h-4 mr-2" /> Đăng ký
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-600">
          Bằng cách đăng ký, bạn đồng ý với điều khoản sử dụng của chúng tôi
        </p>

        <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Đặt lại mật khẩu</DialogTitle>
              <DialogDescription>
                Nhập email của bạn và chúng tôi sẽ gửi cho bạn một liên kết để đặt lại mật khẩu.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email</Label>
                <div className="flex gap-2">
                  <Input
                    id="reset-email"
                    type="email"
                    placeholder="example@email.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                    className="flex-1"
                  />
                  <Button 
                    type="button" 
                    onClick={handleSendOtp}
                    disabled={isOtpSent}
                    variant={isOtpSent ? "secondary" : "default"}
                  >
                    {isOtpSent ? 'Đã gửi' : 'Gửi OTP'}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="otp">Mã OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Nhập 6 chữ số"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                  }}
                  maxLength={6}
                  required
                  disabled={!isOtpSent}
                />
                <p className="text-xs text-gray-500">Nhập mã OTP gồm 6 chữ số</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-password">Mật khẩu mới</Label>
                <div className="relative">
                  <Input
                    id="new-password"
                    type={showNewPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showNewPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500">Tối thiểu 6 ký tự</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Xác nhận mật khẩu mới</Label>
                <div className="relative">
                  <Input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {resetError && <p className="text-sm text-red-600">{resetError}</p>}

              <Button type="submit" className="w-full">
                <KeyRound className="w-4 h-4 mr-2" /> Đặt lại mật khẩu
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}