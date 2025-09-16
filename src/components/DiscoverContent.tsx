import React, { useState, useEffect } from 'react';
import { Search, Filter, TrendingUp, Clock, X } from 'lucide-react';
import { Content } from '../types';
import { ContentCard } from './ContentCard';
import { useAppContext } from '../contexts/AppContext';
import { apiService } from '../services/api';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { mockContent } from '../services/mockData';

interface DiscoverContentProps {
  onScheduleWatch?: (content: Content) => void;
  onAddToWatchlist?: (content: Content) => void;
  onPlayNow?: (content: Content) => void;
}

export const DiscoverContent: React.FC<DiscoverContentProps> = ({
  onScheduleWatch,
  onAddToWatchlist,
  onPlayNow,
}) => {
  const { searchResults, setSearchResults, isLoading, setIsLoading } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    genres: [] as string[],
    platforms: [] as string[],
    type: 'all' as 'all' | 'movies' | 'shows',
    rating: 0,
  });

  const genres = ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Adventure', 'Romance', 'Horror', 'Mystery', 'Fantasy', 'Biography', 'History'];
  const platforms = ['Netflix', 'Hulu', 'Disney+', 'HBO Max', 'Prime Video', 'Apple TV'];

  // Initialize with trending content
  useEffect(() => {
    if (searchResults.length === 0) {
      setSearchResults(mockContent);
    }
  }, []);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setIsLoading(true);
    
    try {
      const results = await apiService.searchContent(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (type: keyof typeof filters, value: any) => {
    setFilters(prev => ({ ...prev, [type]: value }));
  };

  const toggleGenre = (genre: string) => {
    setFilters(prev => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter(g => g !== genre)
        : [...prev.genres, genre]
    }));
  };

  const togglePlatform = (platform: string) => {
    setFilters(prev => ({
      ...prev,
      platforms: prev.platforms.includes(platform)
        ? prev.platforms.filter(p => p !== platform)
        : [...prev.platforms, platform]
    }));
  };

  const clearFilters = () => {
    setFilters({
      genres: [],
      platforms: [],
      type: 'all',
      rating: 0,
    });
  };

  const filteredResults = searchResults.filter(content => {
    // Genre filter
    if (filters.genres.length > 0 && !filters.genres.some(genre => content.genres.includes(genre))) {
      return false;
    }
    
    // Platform filter
    if (filters.platforms.length > 0 && !filters.platforms.some(platform => 
      content.streamingAvailability.some(service => service.platform === platform)
    )) {
      return false;
    }
    
    // Rating filter
    if (filters.rating > 0 && content.rating < filters.rating) {
      return false;
    }
    
    return true;
  });

  const hasActiveFilters = filters.genres.length > 0 || filters.platforms.length > 0 || filters.rating > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <TrendingUp className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Discover Content</h2>
            <p className="text-text-secondary">Find your next watch with unified streaming search</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-text-secondary" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search movies, shows, genres..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
          />
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-primary text-white text-xs px-2 py-1 rounded-full">
                {filters.genres.length + filters.platforms.length + (filters.rating > 0 ? 1 : 0)}
              </span>
            )}
          </button>

          <div className="text-text-secondary text-sm">
            {filteredResults.length} results found
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-gray-50 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-text-primary">Filters</h3>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="text-primary hover:text-primary/80 text-sm font-medium"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Genres */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-primary">Genres</label>
              <div className="flex flex-wrap gap-2">
                {genres.map(genre => (
                  <button
                    key={genre}
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      filters.genres.includes(genre)
                        ? 'bg-primary text-white'
                        : 'bg-white border border-gray-300 text-text-secondary hover:border-gray-400'
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </div>

            {/* Platforms */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-primary">Streaming Platforms</label>
              <div className="flex flex-wrap gap-2">
                {platforms.map(platform => (
                  <button
                    key={platform}
                    onClick={() => togglePlatform(platform)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      filters.platforms.includes(platform)
                        ? 'bg-primary text-white'
                        : 'bg-white border border-gray-300 text-text-secondary hover:border-gray-400'
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-primary">
                Minimum Rating: {filters.rating > 0 ? filters.rating : 'Any'}
              </label>
              <input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={filters.rating}
                onChange={(e) => handleFilterChange('rating', parseFloat(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-text-secondary">
                <span>Any</span>
                <span>10.0</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-3">
            <LoadingSpinner size="lg" className="mx-auto" />
            <p className="text-text-secondary">Searching across all platforms...</p>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && filteredResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredResults.map((content) => (
            <ContentCard
              key={content.contentId}
              content={content}
              onScheduleWatch={onScheduleWatch}
              onAddToWatchlist={onAddToWatchlist}
              onPlayNow={onPlayNow}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredResults.length === 0 && searchResults.length > 0 && (
        <div className="text-center py-12">
          <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            No results match your filters
          </h3>
          <p className="text-text-secondary max-w-md mx-auto mb-4">
            Try adjusting your filters or search terms to find more content.
          </p>
          <button
            onClick={clearFilters}
            className="btn-secondary"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Empty State - No content at all */}
      {!isLoading && searchResults.length === 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            Start discovering content
          </h3>
          <p className="text-text-secondary max-w-md mx-auto">
            Search for movies and TV shows to see where they're available across all streaming platforms.
          </p>
        </div>
      )}
    </div>
  );
};