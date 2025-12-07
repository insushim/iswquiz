import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, User, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/auth/useAuth';

export const Header: React.FC = () => {
  const { user, isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const getRoleBadge = () => {
    if (!user) return null;
    const roleLabels = {
      super_admin: { label: '관리자', variant: 'destructive' as const },
      teacher: { label: '선생님', variant: 'default' as const },
      student: { label: '학생', variant: 'secondary' as const },
    };
    const role = roleLabels[user.role];
    return <Badge variant={role.variant}>{role.label}</Badge>;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🎮</span>
          <span className="font-bold text-xl hidden sm:inline">EduQuiz Live</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                대시보드
              </Link>
              <Link
                to="/join"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                퀴즈 참가
              </Link>

              <div className="flex items-center gap-3 pl-4 border-l">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.photoURL} />
                    <AvatarFallback>{user?.displayName?.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="hidden lg:block">
                    <p className="text-sm font-medium">{user?.displayName}</p>
                    <div className="flex items-center gap-2">
                      {getRoleBadge()}
                      {user?.stats && (
                        <span className="text-xs text-muted-foreground">
                          Lv.{user.stats.level}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Button variant="ghost" size="icon" onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link
                to="/join"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                퀴즈 참가
              </Link>
              <Link to="/login">
                <Button variant="ghost">로그인</Button>
              </Link>
              <Link to="/register">
                <Button>회원가입</Button>
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden border-t bg-background p-4"
        >
          <nav className="flex flex-col gap-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 pb-4 border-b">
                  <Avatar>
                    <AvatarImage src={user?.photoURL} />
                    <AvatarFallback>{user?.displayName?.slice(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user?.displayName}</p>
                    {getRoleBadge()}
                  </div>
                </div>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <User className="h-4 w-4" />
                  대시보드
                </Link>
                <Link
                  to="/join"
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  🎮 퀴즈 참가
                </Link>
                <Link
                  to="/settings"
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Settings className="h-4 w-4" />
                  설정
                </Link>
                <button
                  onClick={() => {
                    handleSignOut();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  로그아웃
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/join"
                  className="p-2 rounded-lg hover:bg-muted"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  퀴즈 참가
                </Link>
                <Link
                  to="/login"
                  className="p-2 rounded-lg hover:bg-muted"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  로그인
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Button className="w-full">회원가입</Button>
                </Link>
              </>
            )}
          </nav>
        </motion.div>
      )}
    </header>
  );
};
