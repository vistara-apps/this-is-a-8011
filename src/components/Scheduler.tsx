import React, { useState } from 'react';
import { Calendar, Clock, Users, MapPin, Plus, X } from 'lucide-react';
import { format, addDays, startOfToday, addHours } from 'date-fns';
import { Content, WatchParty } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { apiService } from '../services/api';
import { LoadingSpinner } from './ui/LoadingSpinner';

interface SchedulerProps {
  variant?: 'default' | 'modal';
  selectedContent?: Content;
  onClose?: () => void;
  onPartyCreated?: (party: WatchParty) => void;
}

export const Scheduler: React.FC<SchedulerProps> = ({
  variant = 'default',
  selectedContent,
  onClose,
  onPartyCreated,
}) => {
  const { user } = useAppContext();
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(!!selectedContent);
  
  // Form state
  const [formData, setFormData] = useState({
    title: selectedContent?.title || '',
    contentId: selectedContent?.contentId || '',
    platform: selectedContent?.streamingAvailability[0]?.platform || '',
    date: format(addDays(startOfToday(), 1), 'yyyy-MM-dd'),
    time: '20:00',
    maxAttendees: 8,
    chatEnabled: true,
    videoChatEnabled: false,
    isPublic: false,
    price: 0,
  });

  const suggestedTimes = [
    { time: '19:00', label: '7:00 PM', description: 'Prime time' },
    { time: '20:00', label: '8:00 PM', description: 'Most popular' },
    { time: '21:00', label: '9:00 PM', description: 'Late evening' },
    { time: '15:00', label: '3:00 PM', description: 'Weekend matinee' },
  ];

  const platforms = ['Netflix', 'Hulu', 'Disney+', 'HBO Max', 'Prime Video', 'Apple TV'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedContent) return;

    setIsCreating(true);
    try {
      const startTime = new Date(`${formData.date}T${formData.time}`);
      
      const newParty = await apiService.createWatchParty({
        contentId: selectedContent.contentId,
        content: selectedContent,
        hostUserId: user.userId,
        hostUsername: user.username,
        startTime,
        platform: formData.platform,
        chatEnabled: formData.chatEnabled,
        videoChatEnabled: formData.videoChatEnabled,
        maxAttendees: formData.maxAttendees,
        isPublic: formData.isPublic,
        price: formData.price > 0 ? formData.price : undefined,
      });

      onPartyCreated?.(newParty);
      setShowCreateForm(false);
      onClose?.();
    } catch (error) {
      console.error('Failed to create watch party:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const isModal = variant === 'modal';

  const content = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-primary/10 p-2 rounded-lg">
            <Calendar className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-text-primary">Schedule Watch Party</h2>
            <p className="text-text-secondary">Coordinate the perfect viewing experience</p>
          </div>
        </div>
        
        {isModal && onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6 text-text-secondary" />
          </button>
        )}
      </div>

      {/* Selected Content Preview */}
      {selectedContent && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex space-x-4">
            <img
              src={selectedContent.poster}
              alt={selectedContent.title}
              className="w-16 h-24 object-cover rounded-md"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-text-primary">{selectedContent.title}</h3>
              <p className="text-text-secondary text-sm mt-1 line-clamp-2">
                {selectedContent.description}
              </p>
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  {selectedContent.duration}
                </span>
                <span className="text-xs bg-gray-200 text-text-secondary px-2 py-1 rounded-full">
                  {selectedContent.genres.join(', ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Party Form */}
      {showCreateForm ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Platform Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-text-primary">
              <MapPin className="w-4 h-4 inline mr-2" />
              Streaming Platform
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {platforms.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setFormData({ ...formData, platform })}
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    formData.platform === platform
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 hover:border-gray-300 text-text-secondary'
                  }`}
                >
                  {platform}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-text-primary">
                <Calendar className="w-4 h-4 inline mr-2" />
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={format(startOfToday(), 'yyyy-MM-dd')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-text-primary">
                <Clock className="w-4 h-4 inline mr-2" />
                Time
              </label>
              <div className="space-y-2">
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                  required
                />
                <div className="flex flex-wrap gap-2">
                  {suggestedTimes.map((suggestion) => (
                    <button
                      key={suggestion.time}
                      type="button"
                      onClick={() => setFormData({ ...formData, time: suggestion.time })}
                      className={`text-xs px-2 py-1 rounded-full transition-colors ${
                        formData.time === suggestion.time
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                      }`}
                    >
                      {suggestion.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Party Settings */}
          <div className="space-y-4">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-text-primary">
                <Users className="w-4 h-4 inline mr-2" />
                Max Attendees
              </label>
              <input
                type="number"
                value={formData.maxAttendees}
                onChange={(e) => setFormData({ ...formData, maxAttendees: parseInt(e.target.value) })}
                min="2"
                max="20"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            {/* Features */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-text-primary">Features</label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.chatEnabled}
                    onChange={(e) => setFormData({ ...formData, chatEnabled: e.target.checked })}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-text-primary">Enable chat</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.videoChatEnabled}
                    onChange={(e) => setFormData({ ...formData, videoChatEnabled: e.target.checked })}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-text-primary">Enable video chat</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                    className="rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <span className="ml-2 text-sm text-text-primary">Make party public</span>
                </label>
              </div>
            </div>

            {/* Pricing (for public parties) */}
            {formData.isPublic && (
              <div className="space-y-3">
                <label className="block text-sm font-medium text-text-primary">
                  Ticket Price (optional)
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <p className="text-xs text-text-secondary">
                  Leave at $0 for free events. Paid events help monetize your content curation.
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                onClose?.();
              }}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || !selectedContent}
              className="btn-primary flex-1 flex items-center justify-center space-x-2"
            >
              {isCreating ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  <span>Schedule Party</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            Ready to schedule a watch party?
          </h3>
          <p className="text-text-secondary max-w-md mx-auto mb-6">
            Select content from the discover page or your watchlist to get started.
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Watch Party</span>
          </button>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-surface rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {content}
          </div>
        </div>
      </div>
    );
  }

  return content;
};