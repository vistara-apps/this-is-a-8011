import { Content, Recommendation, WatchParty } from '../types';
import { mockContent, mockRecommendations, mockWatchParties } from './mockData';

// Mock API service that simulates real API calls
class APIService {
  private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async searchContent(query: string): Promise<Content[]> {
    await this.delay(800); // Simulate API delay
    
    if (!query.trim()) return mockContent;
    
    return mockContent.filter(content =>
      content.title.toLowerCase().includes(query.toLowerCase()) ||
      content.description.toLowerCase().includes(query.toLowerCase()) ||
      content.genres.some(genre => genre.toLowerCase().includes(query.toLowerCase()))
    );
  }

  async getRecommendations(userId: string, mood?: string): Promise<Recommendation[]> {
    await this.delay(1200); // Simulate AI processing time
    
    let recommendations = [...mockRecommendations];
    
    if (mood) {
      // Filter recommendations based on mood
      recommendations = recommendations.filter(rec => 
        rec.mood?.toLowerCase().includes(mood.toLowerCase()) ||
        rec.content.genres.some(genre => 
          mood.toLowerCase().includes(genre.toLowerCase())
        )
      );
    }
    
    return recommendations;
  }

  async createWatchParty(partyData: Partial<WatchParty>): Promise<WatchParty> {
    await this.delay(500);
    
    const newParty: WatchParty = {
      partyId: `party-${Date.now()}`,
      contentId: partyData.contentId!,
      content: partyData.content!,
      hostUserId: partyData.hostUserId!,
      hostUsername: partyData.hostUsername!,
      startTime: partyData.startTime!,
      platform: partyData.platform!,
      chatEnabled: partyData.chatEnabled ?? true,
      videoChatEnabled: partyData.videoChatEnabled ?? false,
      maxAttendees: partyData.maxAttendees ?? 10,
      attendees: [],
      price: partyData.price,
      isPublic: partyData.isPublic ?? false,
      createdAt: new Date(),
      status: 'scheduled',
    };
    
    return newParty;
  }

  async getWatchParties(userId?: string): Promise<WatchParty[]> {
    await this.delay(600);
    
    if (userId) {
      return mockWatchParties.filter(party => 
        party.hostUserId === userId || 
        party.attendees.some(attendee => attendee.userId === userId)
      );
    }
    
    return mockWatchParties.filter(party => party.isPublic);
  }

  async joinWatchParty(partyId: string, userId: string): Promise<boolean> {
    await this.delay(400);
    // Simulate successful join
    return true;
  }

  // Mock AI recommendation generation
  async generateAIRecommendation(preferences: string[], mood: string): Promise<string> {
    await this.delay(1000);
    
    const moodResponses = {
      'adventure': 'Get ready for an epic journey! Based on your love for adventure, I recommend diving into a thrilling sci-fi epic.',
      'comedy': 'Time to laugh! Your comedy preferences suggest you\'d enjoy a witty workplace comedy with heart.',
      'drama': 'For those deeper moments, here\'s a critically acclaimed drama that will leave you thinking.',
      'action': 'Buckle up! High-octane action awaits with stunning visuals and intense sequences.',
      'default': 'Based on your viewing history and current trends, here are some personalized picks just for you!'
    };
    
    return moodResponses[mood.toLowerCase() as keyof typeof moodResponses] || moodResponses.default;
  }
}

export const apiService = new APIService();