import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Users, MessageCircle, X } from 'lucide-react';
import { WatchParty, ChatMessage } from '../types';
import { ChatWindow } from './ChatWindow';
import { useAppContext } from '../contexts/AppContext';

interface WatchPartyPlayerProps {
  party: WatchParty;
  onClose: () => void;
}

export const WatchPartyPlayer: React.FC<WatchPartyPlayerProps> = ({ party, onClose }) => {
  const { user } = useAppContext();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(3 * 60 * 60); // 3 hours in seconds
  const [showChat, setShowChat] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Simulate sync status
  useEffect(() => {
    const messages = [
      'Syncing playback...',
      'All viewers synchronized!',
      'Playback in sync with host',
    ];
    
    let index = 0;
    setSyncMessage(messages[index]);
    
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setSyncMessage(messages[index]);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Simulate playback progress
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentTime(prev => Math.min(prev + 1, duration));
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (currentTime / duration) * 100;

  return (
    <div className="fixed inset-0 bg-black z-50 flex">
      {/* Main Video Area */}
      <div className={`flex-1 flex flex-col ${showChat ? 'pr-80' : ''}`}>
        {/* Video Player */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
          {/* Mock Video Content */}
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <img
              src={party.content.backdrop || party.content.poster}
              alt={party.content.title}
              className="max-w-full max-h-full object-contain opacity-80"
            />
            
            {/* Play/Pause Overlay */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setIsPlaying(true)}
                  className="bg-white bg-opacity-20 backdrop-blur-sm rounded-full p-6 hover:bg-opacity-30 transition-all"
                >
                  <Play className="w-12 h-12 text-white ml-1" />
                </button>
              </div>
            )}
          </div>

          {/* Top Bar */}
          <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black/70 to-transparent p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h2 className="text-white font-semibold text-lg">{party.content.title}</h2>
                <div className="bg-red-600 text-white text-sm px-2 py-1 rounded-full flex items-center space-x-1">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  <span>LIVE</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-white text-sm">
                  <Users className="w-4 h-4 inline mr-1" />
                  {party.attendees.length + 1} watching
                </div>
                
                <button
                  onClick={() => setShowChat(!showChat)}
                  className="bg-white bg-opacity-20 backdrop-blur-sm text-white p-2 rounded-lg hover:bg-opacity-30 transition-all"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>
                
                <button
                  onClick={onClose}
                  className="bg-white bg-opacity-20 backdrop-blur-sm text-white p-2 rounded-lg hover:bg-opacity-30 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
            {/* Sync Status */}
            <div className="text-center mb-4">
              <p className="text-white text-sm opacity-80">{syncMessage}</p>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="bg-white bg-opacity-30 rounded-full h-2 mb-2">
                <div
                  className="bg-primary rounded-full h-2 transition-all duration-1000"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between text-white text-sm">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex items-center justify-center space-x-6">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-white bg-opacity-20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-opacity-30 transition-all"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
              </button>
              
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="bg-white bg-opacity-20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-opacity-30 transition-all"
              >
                {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
              </button>
              
              <button className="bg-white bg-opacity-20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-opacity-30 transition-all">
                <Maximize className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="w-80 bg-surface border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-text-primary">Watch Party Chat</h3>
            <p className="text-text-secondary text-sm">{party.attendees.length + 1} participants</p>
          </div>
          
          <div className="flex-1">
            <ChatWindow
              variant="compact"
              partyId={party.partyId}
              isVideoEnabled={isVideoEnabled}
              onToggleVideo={() => setIsVideoEnabled(!isVideoEnabled)}
              className="h-full rounded-none shadow-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};