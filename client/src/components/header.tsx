import { useState, useEffect } from "react";
import { Building2, Globe, Menu, User as UserIcon } from "lucide-react";
import { authService, type User } from "@/lib/auth";

interface HeaderProps {
  onShowAuth: (mode: "login" | "register") => void;
  onShowHostDashboard: () => void;
}

export default function Header({ onShowAuth, onShowHostDashboard }: HeaderProps) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setIsUserMenuOpen(false);
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-2">
              <Building2 className="text-primary text-2xl" data-testid="icon-logo" />
              <span className="text-xl font-bold text-foreground" data-testid="text-brand">
                StayBooker
              </span>
            </div>
            <nav className="hidden md:flex space-x-6">
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-stays"
              >
                Stays
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-host"
              >
                Host
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-help"
              >
                Help
              </a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <button
              className="text-muted-foreground hover:text-foreground transition-colors hidden sm:block"
              data-testid="button-become-host"
            >
              Become a Host
            </button>
            <button
              className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              data-testid="button-language"
            >
              <Globe className="w-5 h-5" />
            </button>
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-2 bg-card border border-border rounded-full py-2 px-4 hover:shadow-md transition-shadow"
                data-testid="button-user-menu"
              >
                <Menu className="w-4 h-4 text-muted-foreground" />
                <UserIcon className="w-6 h-6 text-muted-foreground" />
              </button>
              
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 bg-card border border-border rounded-lg shadow-lg py-2 w-56 z-50">
                  {user ? (
                    <>
                      <div className="px-4 py-2 border-b border-border">
                        <p className="font-medium text-foreground" data-testid="text-user-name">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                          {user.email}
                        </p>
                      </div>
                      {user.isHost && (
                        <button
                          onClick={() => {
                            onShowHostDashboard();
                            setIsUserMenuOpen(false);
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted"
                          data-testid="button-host-dashboard"
                        >
                          Host Dashboard
                        </button>
                      )}
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="link-my-bookings"
                      >
                        My Bookings
                      </a>
                      <hr className="my-2 border-border" />
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="button-logout"
                      >
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => {
                          onShowAuth("login");
                          setIsUserMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="button-sign-in"
                      >
                        Sign in
                      </button>
                      <button
                        onClick={() => {
                          onShowAuth("register");
                          setIsUserMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="button-sign-up"
                      >
                        Sign up
                      </button>
                      <hr className="my-2 border-border" />
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="link-host-home"
                      >
                        Host your home
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-foreground hover:bg-muted"
                        data-testid="link-help-center"
                      >
                        Help Center
                      </a>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
