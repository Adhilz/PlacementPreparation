import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GraduationCap, Moon, Sun, Menu, X, LogOut, User, Settings } from "lucide-react";

export default function Navbar() {
  const { user } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', !isDark ? 'dark' : 'light');
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return 'U';
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase();
  };

  return (
    <nav className="glassmorphism sticky top-0 z-50 border-b border-white/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer" data-testid="link-home">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-500 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">PlacePrep</span>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/">
              <a className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="link-dashboard">
                Dashboard
              </a>
            </Link>
            <Link href="/aptitude-test">
              <a className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="link-tests">
                Tests
              </a>
            </Link>
            <Link href="/group-discussion">
              <a className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="link-discussions">
                Discussions
              </a>
            </Link>
            <Link href="/coding-challenge">
              <a className="text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="link-challenges">
                Challenges
              </a>
            </Link>
          </div>
          
          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="glassmorphism hover:bg-white/20 transition-all"
              data-testid="button-theme-toggle"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              ) : (
                <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              )}
            </Button>
            
            {/* User Profile */}
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-3 hover:bg-transparent" data-testid="button-user-menu">
                    <Avatar className="w-8 h-8 ring-2 ring-primary">
                      <AvatarImage src={user.profileImageUrl || undefined} alt={`${user.firstName} ${user.lastName}`} />
                      <AvatarFallback className="bg-gradient-to-r from-primary to-purple-500 text-white text-sm">
                        {getInitials(user.firstName || undefined, user.lastName || undefined)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:block">
                      {user.firstName ? `${user.firstName} ${user.lastName || ''}` : user.email}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="glassmorphism border-white/20">
                  <DropdownMenuItem className="cursor-pointer" data-testid="menu-profile">
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  {user.role === 'admin' && (
                    <Link href="/admin-dashboard">
                      <DropdownMenuItem className="cursor-pointer" data-testid="menu-admin">
                        <Settings className="w-4 h-4 mr-2" />
                        Admin Dashboard
                      </DropdownMenuItem>
                    </Link>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer text-red-600"
                    onClick={() => window.location.href = '/api/logout'}
                    data-testid="menu-logout"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden glassmorphism hover:bg-white/20"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              ) : (
                <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/20 py-4 space-y-2 animate-slide-up">
            <Link href="/">
              <a className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="mobile-link-dashboard">
                Dashboard
              </a>
            </Link>
            <Link href="/aptitude-test">
              <a className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="mobile-link-tests">
                Tests
              </a>
            </Link>
            <Link href="/group-discussion">
              <a className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="mobile-link-discussions">
                Discussions
              </a>
            </Link>
            <Link href="/coding-challenge">
              <a className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="mobile-link-challenges">
                Challenges
              </a>
            </Link>
            {user?.role === 'admin' && (
              <Link href="/admin-dashboard">
                <a className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-primary transition-colors" data-testid="mobile-link-admin">
                  Admin Dashboard
                </a>
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
