import React from 'react';
import { Calendar, Clock, Star, Play, Plus } from 'lucide-react';
import { Content } from '../types';

interface ContentCardProps {
  content: Content;
  variant?: 'default' | 'compact';
  onScheduleWatch?: (content: Content) => void;
  onAddToWatchlist?: (content: Content) => void;
  onPlayNow?: (content: Content) => void;
  className?: string;
}

export const ContentCard: React.FC<ContentCardProps> = ({
  content,
  variant = 'default',
  onScheduleWatch,
  onAddToWatchlist,
  onPlayNow,
  className = '',
}) => {
  const isCompact = variant === 'compact';

  return (
    <div className={`card hover:shadow-lg transition-all duration-300 group ${className}`}>
      {/* Content Image */}
      <div className="relative overflow-hidden rounded-md mb-4">
        <img
          src={content.poster}
          alt={content.title}
          className={`w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            isCompact ? 'h-32 sm:h-40' : 'h-48 sm:h-56'
          }`}
        />
        
        {/* Overlay Actions */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-x-2">
            {onPlayNow && (
              <button
                onClick={() => onPlayNow(content)}
                className="bg-primary text-white p-2 rounded-full hover:bg-primary/90 transition-colors"
                title="Play Now"
              >
                <Play className="w-4 h-4" />
              </button>
            )}
            {onScheduleWatch && (
              <button
                onClick={() => onScheduleWatch(content)}
                className="bg-surface text-text-primary p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Schedule Watch Party"
              >
                <Calendar className="w-4 h-4" />
              </button>
            )}
            {onAddToWatchlist && (
              <button
                onClick={() => onAddToWatchlist(content)}
                className="bg-surface text-text-primary p-2 rounded-full hover:bg-gray-100 transition-colors"
                title="Add to Watchlist"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content Info */}
      <div className="space-y-2">
        <h3 className={`font-semibold text-text-primary line-clamp-2 ${
          isCompact ? 'text-sm' : 'text-base sm:text-lg'
        }`}>
          {content.title}
        </h3>
        
        {!isCompact && (
          <p className="text-text-secondary text-sm line-clamp-2">
            {content.description}
          </p>
        )}

        {/* Metadata */}
        <div className="flex items-center space-x-3 text-xs text-text-secondary">
          <div className="flex items-center space-x-1">
            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
            <span>{content.rating}</span>
          </div>
          
          {content.duration && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{content.duration}</span>
            </div>
          )}
          
          <span className="text-primary font-medium">{content.releaseDate.split('-')[0]}</span>
        </div>

        {/* Genres */}
        <div className="flex flex-wrap gap-1">
          {content.genres.slice(0, isCompact ? 2 : 3).map((genre) => (
            <span
              key={genre}
              className="bg-gray-100 text-text-secondary text-xs px-2 py-1 rounded-full"
            >
              {genre}
            </span>
          ))}
        </div>

        {/* Streaming Availability */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-text-primary">Available on:</p>
          <div className="flex flex-wrap gap-1">
            {content.streamingAvailability.slice(0, isCompact ? 2 : 3).map((service, index) => (
              <div
                key={index}
                className="bg-primary/10 text-primary text-xs px-2 py-1 rounded flex items-center space-x-1"
              >
                <span>{service.platform}</span>
                {service.type !== 'subscription' && service.price && (
                  <span className="font-medium">({service.price})</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};