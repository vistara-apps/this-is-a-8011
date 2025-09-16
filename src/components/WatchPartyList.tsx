import React, { useState, useEffect } from 'react';
import { Users, Calendar, Clock, MapPin, DollarSign, Play, UserPlus } from 'lucide-react';
import { WatchParty } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { apiService } from '../services/api';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { LoadingSpinner } from './ui/LoadingSpinner';

interface WatchPartyListProps {
  showPublicParties?: boolean;
  onJoinParty?: (party: WatchParty) => void;
  onWatchNow?: (party: WatchParty) => void;
}

export const WatchPartyList: React.FC<WatchPartyListProps> = ({
  showPublicParties = false,
  onJoinParty,
  onWatchNow,
}) => {
  const { user, watchParties, setWatchParties } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'live' | 'past'>('upcoming');

  useEffect(() => {
    loadWatchParties();
  }, [showPublicParties, user]);

  const loadWatchParties = async () => {
    setIsLoading(true);
    try {
      const parties = showPublicParties 
        ? await apiService.getWatchParties()
        : await apiService.getWatchParties(user?.userId);
      setWatchParties(parties);
    } catch (error) {
      console.error('Failed to load watch parties:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinParty = async (party: WatchParty) => {
    if (!user) return;
    
    try {
      await apiService.joinWatchParty(party.partyId, user.userId);
      onJoinParty?.(party);
    } catch (error) {
      console.error('Failed to join party:', error);
    }
  };

  const getPartyStatus = (party: WatchParty) => {
    const now = new Date();
    const startTime = new Date(party.startTime);
    const endTime = party.endTime ? new Date(party.endTime) : new Date(startTime.getTime() + 3 * 60 * 60 * 1000); // 3 hours default

    if (now < startTime) return 'upcoming';
    if (now >= startTime && now <= endTime) return 'live';
    return 'past';
  };

  const filteredParties = watchParties.filter(party => {
    const status = getPartyStatus(party);
    if (filter === 'all') return true;
    return status === filter;
  });

  const upcomingCount = watchParties.filter(p => getPartyStatus(p) === 'upcoming').length;
  const liveCount = watchParties.filter(p => getPartyStatus(p) === 'live').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center space-y-3">
          <LoadingSpinner size="lg" className="mx-auto" />
          <p className="text-text-secondary">Loading watch parties...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">
            {showPublicParties ? 'Public Watch Parties' : 'My Watch Parties'}
          </h2>
          <p className="text-text-secondary">
            {showPublicParties 
              ? 'Join exciting watch parties hosted by the community'
              : 'Manage your scheduled and ongoing watch parties'
            }
          </p>
        </div>

        {/* Filter tabs */}
        <div className="flex bg-gray-100 rounded-lg p-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'upcoming', label: `Upcoming (${upcomingCount})` },
            { id: 'live', label: `Live (${liveCount})` },
            { id: 'past', label: 'Past' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-white text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Watch Parties Grid */}
      {filteredParties.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredParties.map((party) => {
            const status = getPartyStatus(party);
            const isHost = party.hostUserId === user?.userId;
            const isJoined = party.attendees.some(attendee => attendee.userId === user?.userId);

            return (
              <div key={party.partyId} className="card hover:shadow-lg transition-all">
                {/* Content Info */}
                <div className="flex space-x-4 mb-4">
                  <img
                    src={party.content.poster}
                    alt={party.content.title}
                    className="w-20 h-28 object-cover rounded-md"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-text-primary text-lg mb-1">
                      {party.content.title}
                    </h3>
                    <p className="text-text-secondary text-sm mb-2 line-clamp-2">
                      {party.content.description}
                    </p>
                    
                    {/* Status Badge */}
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        status === 'live' 
                          ? 'bg-red-100 text-red-800'
                          : status === 'upcoming'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {status === 'live' ? '🔴 Live' : status === 'upcoming' ? '📅 Upcoming' : '✅ Ended'}
                      </span>
                      
                      {party.price && (
                        <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">
                          ${party.price}
                        </span>
                      )}
                    </div>

                    {/* Host Info */}
                    <p className="text-text-secondary text-sm">
                      Hosted by <span className="font-medium">{party.hostUsername}</span>
                    </p>
                  </div>
                </div>

                {/* Party Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-text-secondary text-sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>{format(new Date(party.startTime), 'MMM d, yyyy')}</span>
                  </div>
                  
                  <div className="flex items-center text-text-secondary text-sm">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>
                      {format(new Date(party.startTime), 'h:mm a')}
                      {status === 'upcoming' && (
                        <span className="ml-2 text-primary font-medium">
                          ({formatDistanceToNow(new Date(party.startTime))} to go)
                        </span>
                      )}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-text-secondary text-sm">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{party.platform}</span>
                  </div>
                  
                  <div className="flex items-center text-text-secondary text-sm">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{party.attendees.length} / {party.maxAttendees} attendees</span>
                  </div>
                </div>

                {/* Features */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {party.chatEnabled && (
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      💬 Chat
                    </span>
                  )}
                  {party.videoChatEnabled && (
                    <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                      📹 Video
                    </span>
                  )}
                  {party.isPublic && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                      🌍 Public
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {status === 'live' && (isHost || isJoined) && (
                    <button
                      onClick={() => onWatchNow?.(party)}
                      className="btn-primary flex items-center space-x-2 flex-1"
                    >
                      <Play className="w-4 h-4" />
                      <span>Join Now</span>
                    </button>
                  )}
                  
                  {status === 'upcoming' && !isHost && !isJoined && (
                    <button
                      onClick={() => handleJoinParty(party)}
                      className="btn-primary flex items-center space-x-2 flex-1"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{party.price ? `Join ($${party.price})` : 'Join Party'}</span>
                    </button>
                  )}
                  
                  {status === 'upcoming' && (isHost || isJoined) && (
                    <button
                      className="btn-secondary flex items-center space-x-2 flex-1"
                      disabled
                    >
                      <Calendar className="w-4 h-4" />
                      <span>{isHost ? 'You\'re hosting' : 'You\'re joined'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">
            {filter === 'upcoming' 
              ? 'No upcoming watch parties'
              : filter === 'live'
              ? 'No live watch parties'
              : 'No watch parties found'
            }
          </h3>
          <p className="text-text-secondary max-w-md mx-auto">
            {showPublicParties
              ? 'Check back soon for new public watch parties or create your own!'
              : 'Start by scheduling a watch party with your friends.'
            }
          </p>
        </div>
      )}
    </div>
  );
};