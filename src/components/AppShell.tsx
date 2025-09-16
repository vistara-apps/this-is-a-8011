import React, { useState } from 'react';
import { Search, Calendar, Users, Sparkles, User, Menu, X } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';

interface AppShellProps {
  children: React.ReactNode;
  currentView: string;
  onViewChange: (view: string) => void;
}

export const AppShell: React.FC<AppShellProps> = ({ children, currentView, onViewChange }) => {
  const { user } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = [
    { id: 'discover', label: 'Discover', icon: Search },
    { id: 'recommendations', label: 'AI Picks', icon: Sparkles },
    { id: 'parties', label: 'Watch Parties', icon: Users },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
  ];

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="bg-surface border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl sm:text-2xl font-bold text-primary">WatchMate AI</h1>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      currentView === item.id
                        ? 'bg-primary text-white'
                        : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* User Menu & Mobile Menu Button */}
            <div className="flex items-center space-x-4">
              {user && (
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <User className="w-4 h-4 text-text-secondary" />
                  <span className="text-text-primary font-medium">{user.username}</span>
                  {user.isPremium && (
                    <span className="bg-accent text-white text-xs px-2 py-1 rounded-full">Pro</span>
                  )}
                </div>
              )}
              
              {/* Mobile menu button */}
              <button
                className="md:hidden p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-gray-100"
                onClick={toggleMobileMenu}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-surface border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onViewChange(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      currentView === item.id
                        ? 'bg-primary text-white'
                        : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </button>
                );
              })}
              
              {user && (
                <div className="flex items-center px-3 py-2 text-sm border-t border-gray-200 mt-2 pt-2">
                  <User className="w-4 h-4 text-text-secondary mr-2" />
                  <span className="text-text-primary font-medium">{user.username}</span>
                  {user.isPremium && (
                    <span className="bg-accent text-white text-xs px-2 py-1 rounded-full ml-2">Pro</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};