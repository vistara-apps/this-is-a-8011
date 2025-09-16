import React, { useState, useRef, useEffect } from 'react';
import { Send, Video, VideoOff, Mic, MicOff, Users, Smile } from 'lucide-react';
import { ChatMessage } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { format } from 'date-fns';

interface ChatWindowProps {
  variant?: 'default' | 'compact';
  partyId: string;
  isVideoEnabled?: boolean;
  onToggleVideo?: () => void;
  onToggleAudio?: () => void;
  className?: string;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  variant = 'default',
  partyId,
  isVideoEnabled = false,
  onToggleVideo,
  onToggleAudio,
  className = '',
}) => {
  const { user } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock initial messages
  useEffect(() => {
    const mockMessages: ChatMessage[] = [
      {
        id: '1',
        userId: 'system',
        username: 'System',
        message: 'Welcome to the watch party! 🍿',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        type: 'system',
      },
      {
        id: '2',
        userId: 'user-2',
        username: 'ChefWatcher',
        message: 'Super excited for this one!',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        type: 'message',
      },
      {
        id: '3',
        userId: 'user-3',
        username: 'SciFiFan',
        message: 'Has everyone synced up?',
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        type: 'message',
      },
    ];
    setMessages(mockMessages);
  }, [partyId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      userId: user.userId,
      username: user.username,
      message: newMessage.trim(),
      timestamp: new Date(),
      type: 'message',
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const handleToggleAudio = () => {
    setIsAudioEnabled(!isAudioEnabled);
    onToggleAudio?.();
  };

  const isCompact = variant === 'compact';

  return (
    <div className={`bg-surface rounded-lg shadow-card flex flex-col ${
      isCompact ? 'h-80' : 'h-96'
    } ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Users className="w-5 h-5 text-text-secondary" />
          <h3 className="font-semibold text-text-primary">
            {isCompact ? 'Chat' : 'Watch Party Chat'}
          </h3>
          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
            {messages.filter(m => m.type === 'message').length + 1} online
          </span>
        </div>

        {/* Video Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleAudio}
            className={`p-2 rounded-lg transition-colors ${
              isAudioEnabled
                ? 'bg-gray-100 text-text-primary hover:bg-gray-200'
                : 'bg-red-100 text-red-600 hover:bg-red-200'
            }`}
            title={isAudioEnabled ? 'Mute' : 'Unmute'}
          >
            {isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </button>
          
          <button
            onClick={onToggleVideo}
            className={`p-2 rounded-lg transition-colors ${
              isVideoEnabled
                ? 'bg-gray-100 text-text-primary hover:bg-gray-200'
                : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
            }`}
            title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
          >
            {isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`${
              message.type === 'system'
                ? 'text-center text-text-secondary text-sm italic'
                : message.userId === user?.userId
                ? 'flex justify-end'
                : 'flex justify-start'
            }`}
          >
            {message.type === 'system' ? (
              <span>{message.message}</span>
            ) : (
              <div
                className={`max-w-xs lg:max-w-md px-3 py-2 rounded-lg ${
                  message.userId === user?.userId
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-text-primary'
                }`}
              >
                {message.userId !== user?.userId && (
                  <div className="text-xs font-medium mb-1 opacity-80">
                    {message.username}
                  </div>
                )}
                <div className="text-sm">{message.message}</div>
                <div
                  className={`text-xs mt-1 opacity-70 ${
                    message.userId === user?.userId ? 'text-right' : 'text-left'
                  }`}
                >
                  {format(message.timestamp, 'HH:mm')}
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              maxLength={500}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded hover:bg-gray-100 transition-colors"
              title="Add emoji"
            >
              <Smile className="w-4 h-4 text-text-secondary" />
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};