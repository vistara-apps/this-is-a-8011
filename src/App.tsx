import React, { useState } from 'react';
import { AppProvider } from './contexts/AppContext';
import { AppShell } from './components/AppShell';
import { DiscoverContent } from './components/DiscoverContent';
import { AIRecommendation } from './components/AIRecommendation';
import { WatchPartyList } from './components/WatchPartyList';
import { Scheduler } from './components/Scheduler';
import { WatchPartyPlayer } from './components/WatchPartyPlayer';
import { Content, WatchParty } from './types';

function App() {
  const [currentView, setCurrentView] = useState('discover');
  const [selectedContent, setSelectedContent] = useState<Content | null>(null);
  const [showScheduler, setShowScheduler] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const [currentParty, setCurrentParty] = useState<WatchParty | null>(null);

  const handleScheduleWatch = (content: Content) => {
    setSelectedContent(content);
    setShowScheduler(true);
  };

  const handleAddToWatchlist = (content: Content) => {
    // Mock implementation - in real app, this would save to user's watchlist
    console.log('Added to watchlist:', content.title);
    // You could show a toast notification here
  };

  const handlePlayNow = (content: Content) => {
    // Mock implementation - in real app, this would redirect to the streaming platform
    console.log('Playing now:', content.title);
    // You could open the platform URL or show a modal with platform options
  };

  const handleJoinParty = (party: WatchParty) => {
    setCurrentParty(party);
    setShowPlayer(true);
  };

  const handleWatchNow = (party: WatchParty) => {
    setCurrentParty(party);
    setShowPlayer(true);
  };

  const handlePartyCreated = (party: WatchParty) => {
    console.log('Party created:', party.partyId);
    setCurrentView('parties');
    setShowScheduler(false);
    setSelectedContent(null);
  };

  const handleCloseScheduler = () => {
    setShowScheduler(false);
    setSelectedContent(null);
  };

  const handleClosePlayer = () => {
    setShowPlayer(false);
    setCurrentParty(null);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'discover':
        return (
          <DiscoverContent
            onScheduleWatch={handleScheduleWatch}
            onAddToWatchlist={handleAddToWatchlist}
            onPlayNow={handlePlayNow}
          />
        );
      
      case 'recommendations':
        return (
          <AIRecommendation
            onScheduleWatch={handleScheduleWatch}
            onAddToWatchlist={handleAddToWatchlist}
          />
        );
      
      case 'parties':
        return (
          <WatchPartyList
            showPublicParties={false}
            onJoinParty={handleJoinParty}
            onWatchNow={handleWatchNow}
          />
        );
      
      case 'schedule':
        return (
          <Scheduler
            selectedContent={selectedContent}
            onPartyCreated={handlePartyCreated}
          />
        );
      
      default:
        return (
          <DiscoverContent
            onScheduleWatch={handleScheduleWatch}
            onAddToWatchlist={handleAddToWatchlist}
            onPlayNow={handlePlayNow}
          />
        );
    }
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-bg">
        <AppShell currentView={currentView} onViewChange={setCurrentView}>
          {renderCurrentView()}
        </AppShell>

        {/* Scheduler Modal */}
        {showScheduler && (
          <Scheduler
            variant="modal"
            selectedContent={selectedContent}
            onClose={handleCloseScheduler}
            onPartyCreated={handlePartyCreated}
          />
        )}

        {/* Watch Party Player */}
        {showPlayer && currentParty && (
          <WatchPartyPlayer
            party={currentParty}
            onClose={handleClosePlayer}
          />
        )}
      </div>
    </AppProvider>
  );
}

export default App;