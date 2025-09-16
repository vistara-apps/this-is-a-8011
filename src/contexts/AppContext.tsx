import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Content, Watchlist, WatchParty, Recommendation } from '../types';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  watchlists: Watchlist[];
  setWatchlists: (watchlists: Watchlist[]) => void;
  recommendations: Recommendation[];
  setRecommendations: (recommendations: Recommendation[]) => void;
  watchParties: WatchParty[];
  setWatchParties: (parties: WatchParty[]) => void;
  searchResults: Content[];
  setSearchResults: (results: Content[]) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [watchlists, setWatchlists] = useState<Watchlist[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [watchParties, setWatchParties] = useState<WatchParty[]>([]);
  const [searchResults, setSearchResults] = useState<Content[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize with demo user and data
  useEffect(() => {
    const demoUser: User = {
      userId: 'demo-user-1',
      username: 'MovieFan2024',
      email: 'demo@watchmate.ai',
      streamingServiceConnections: ['Netflix', 'Hulu', 'Disney+', 'Prime Video'],
      preferences: ['Action', 'Sci-Fi', 'Comedy', 'Drama'],
      createdAt: new Date(),
      updatedAt: new Date(),
      isPremium: false,
    };
    setUser(demoUser);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        watchlists,
        setWatchlists,
        recommendations,
        setRecommendations,
        watchParties,
        setWatchParties,
        searchResults,
        setSearchResults,
        isLoading,
        setIsLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};