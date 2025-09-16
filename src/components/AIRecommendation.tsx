import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Lightbulb, TrendingUp } from 'lucide-react';
import { Recommendation } from '../types';
import { ContentCard } from './ContentCard';
import { LoadingSpinner } from './ui/LoadingSpinner';
import { apiService } from '../services/api';
import { useAppContext } from '../contexts/AppContext';

interface AIRecommendationProps {
  variant?: 'default' | 'moodBased' | 'collaborative';
  onScheduleWatch?: (content: any) => void;
  onAddToWatchlist?: (content: any) => void;
}

export const AIRecommendation: React.FC<AIRecommendationProps> = ({
  variant = 'default',
  onScheduleWatch,
  onAddToWatchlist,
}) => {
  const { user, recommendations, setRecommendations } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [aiInsight, setAiInsight] = useState<string>('');

  const moods = [
    { id: 'adventure', label: '🏔️ Adventure', description: 'Epic journeys and thrills' },
    { id: 'comedy', label: '😂 Comedy', description: 'Laughs and feel-good vibes' },
    { id: 'drama', label: '🎭 Drama', description: 'Deep stories and emotions' },
    { id: 'action', label: '💥 Action', description: 'High-energy entertainment' },
    { id: 'sci-fi', label: '🚀 Sci-Fi', description: 'Future worlds and technology' },
    { id: 'romance', label: '💕 Romance', description: 'Love stories and relationships' },
  ];

  const loadRecommendations = async (mood?: string) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const newRecommendations = await apiService.getRecommendations(user.userId, mood);
      setRecommendations(newRecommendations);
      
      if (mood) {
        const insight = await apiService.generateAIRecommendation(user.preferences, mood);
        setAiInsight(insight);
      }
    } catch (error) {
      console.error('Failed to load recommendations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (recommendations.length === 0) {
      loadRecommendations();
    }
  }, [user]);

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    loadRecommendations(mood);
  };

  const handleRefresh = () => {
    loadRecommendations(selectedMood || undefined);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Sparkles className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">AI Recommendations</h2>
            <p className="text-text-secondary">Personalized picks just for you</p>
          </div>
        </div>
        
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className="btn-secondary flex items-center space-x-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Mood Selection */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Lightbulb className="w-5 h-5 text-accent" />
          <h3 className="text-lg font-semibold text-text-primary">What's your mood?</h3>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {moods.map((mood) => (
            <button
              key={mood.id}
              onClick={() => handleMoodSelect(mood.id)}
              className={`p-3 rounded-lg border-2 transition-all text-left ${
                selectedMood === mood.id
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-gray-200 hover:border-gray-300 text-text-secondary hover:text-text-primary'
              }`}
            >
              <div className="text-sm font-medium">{mood.label}</div>
              <div className="text-xs mt-1 opacity-80">{mood.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* AI Insight */}
      {aiInsight && (
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="bg-primary/10 p-2 rounded-lg flex-shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-text-primary mb-2">AI Insight</h4>
              <p className="text-text-secondary">{aiInsight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-3">
            <LoadingSpinner size="lg" className="mx-auto" />
            <p className="text-text-secondary">Curating personalized recommendations...</p>
          </div>
        </div>
      )}

      {/* Recommendations Grid */}
      {!isLoading && recommendations.length > 0 && (
        <div className="space-y-6">
          {/* Categorized Recommendations */}
          {['ai', 'trending', 'group'].map(type => {
            const typeRecs = recommendations.filter(rec => rec.type === type);
            if (typeRecs.length === 0) return null;

            const typeLabels = {
              ai: { icon: Sparkles, label: 'AI Curated', color: 'text-primary' },
              trending: { icon: TrendingUp, label: 'Trending Now', color: 'text-accent' },
              group: { icon: Sparkles, label: 'Group Favorites', color: 'text-green-600' },
            };

            const { icon: Icon, label, color } = typeLabels[type as keyof typeof typeLabels];

            return (
              <div key={type} className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Icon className={`w-5 h-5 ${color}`} />
                  <h3 className="text-lg font-semibold text-text-primary">{label}</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {typeRecs.map((recommendation) => (
                    <div key={recommendation.recommendationId} className="space-y-3">
                      <ContentCard
                        content={recommendation.content}
                        onScheduleWatch={onScheduleWatch}
                        onAddToWatchlist={onAddToWatchlist}
                      />
                      
                      {/* Recommendation Reason */}
                      <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-sm text-text-secondary">{recommendation.reason}</p>
                        <div className="flex items-center justify-between mt-2">
                          {recommendation.mood && (
                            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                              {recommendation.mood}
                            </span>
                          )}
                          <span className="text-xs text-text-secondary">
                            {Math.round(recommendation.confidence * 100)}% match
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && recommendations.length === 0 && (
        <div className="text-center py-12">
          <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            No recommendations yet
          </h3>
          <p className="text-text-secondary max-w-md mx-auto">
            Select a mood above or refresh to get AI-powered recommendations based on your preferences.
          </p>
        </div>
      )}
    </div>
  );
};