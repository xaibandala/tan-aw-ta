// YouTube Data API v3 Service
const BASE_URL = 'https://www.googleapis.com/youtube/v3';
const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

export interface YouTubeVideo {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default: { url: string; width: number; height: number };
      medium: { url: string; width: number; height: number };
      high: { url: string; width: number; height: number };
      standard?: { url: string; width: number; height: number };
      maxres?: { url: string; width: number; height: number };
    };
    channelTitle: string;
    channelId: string;
    publishedAt: string;
    tags?: string[];
    categoryId: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
    dislikeCount: string;
    commentCount: string;
  };
  contentDetails?: {
    duration: string;
  };
}

export interface YouTubeChannel {
  id: string;
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
  };
  statistics?: {
    subscriberCount: string;
    videoCount: string;
    viewCount: string;
  };
}

export interface YouTubeSearchResult {
  id: {
    kind: string;
    videoId?: string;
    channelId?: string;
    playlistId?: string;
  };
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      default: { url: string };
      medium: { url: string };
      high: { url: string };
    };
    channelTitle: string;
    channelId: string;
    publishedAt: string;
  };
}

export interface YouTubeComment {
  id: string;
  snippet: {
    topLevelComment: {
      snippet: {
        textDisplay: string;
        authorDisplayName: string;
        authorProfileImageUrl: string;
        likeCount: number;
        publishedAt: string;
      };
    };
    totalReplyCount: number;
  };
}

class YouTubeService {
  private apiKey: string;

  constructor() {
    this.apiKey = API_KEY;
  }

  setApiKey(key: string) {
    this.apiKey = key;
  }

  getApiKey(): string {
    return this.apiKey;
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  private async fetchAPI(endpoint: string, params: Record<string, string> = {}) {
    if (!this.apiKey) {
      throw new Error('YouTube API key not configured. Please set VITE_YOUTUBE_API_KEY in your .env file');
    }

    const url = new URL(`${BASE_URL}/${endpoint}`);
    url.searchParams.append('key', this.apiKey);
    
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    const response = await fetch(url.toString());
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'YouTube API request failed');
    }

    return response.json();
  }

  // Get most popular videos
  async getMostPopularVideos(maxResults = 20, regionCode = 'US') {
    const data = await this.fetchAPI('videos', {
      part: 'snippet,statistics,contentDetails',
      chart: 'mostPopular',
      maxResults: maxResults.toString(),
      regionCode,
    });
    
    return data.items as YouTubeVideo[];
  }

  // Get trending videos by category
  async getTrendingByCategory(categoryId: string, maxResults = 20) {
    const data = await this.fetchAPI('videos', {
      part: 'snippet,statistics,contentDetails',
      chart: 'mostPopular',
      videoCategoryId: categoryId,
      maxResults: maxResults.toString(),
    });
    
    return data.items as YouTubeVideo[];
  }

  // Search videos
  async searchVideos(query: string, maxResults = 20) {
    const data = await this.fetchAPI('search', {
      part: 'snippet',
      q: query,
      type: 'video',
      maxResults: maxResults.toString(),
      order: 'relevance',
    });
    
    return data.items as YouTubeSearchResult[];
  }

  // Get video details
  async getVideoDetails(videoId: string) {
    const data = await this.fetchAPI('videos', {
      part: 'snippet,statistics,contentDetails',
      id: videoId,
    });
    
    return data.items[0] as YouTubeVideo;
  }

  // Get multiple video details
  async getMultipleVideoDetails(videoIds: string) {
    const data = await this.fetchAPI('videos', {
      part: 'snippet,statistics,contentDetails',
      id: videoIds,
    });
    
    return data.items as YouTubeVideo[];
  }

  // Get related videos
  async getRelatedVideos(videoId: string, maxResults = 10) {
    const data = await this.fetchAPI('search', {
      part: 'snippet',
      relatedToVideoId: videoId,
      type: 'video',
      maxResults: maxResults.toString(),
    });
    
    return data.items as YouTubeSearchResult[];
  }

  // Get channel details
  async getChannelDetails(channelId: string) {
    const data = await this.fetchAPI('channels', {
      part: 'snippet,statistics',
      id: channelId,
    });
    
    return data.items[0] as YouTubeChannel;
  }

  // Get video comments
  async getVideoComments(videoId: string, maxResults = 20) {
    const data = await this.fetchAPI('commentThreads', {
      part: 'snippet',
      videoId: videoId,
      maxResults: maxResults.toString(),
      order: 'relevance',
    });
    
    return data.items as YouTubeComment[];
  }

  // Get video categories
  async getVideoCategories(regionCode = 'US') {
    const data = await this.fetchAPI('videoCategories', {
      part: 'snippet',
      regionCode,
    });
    
    return data.items;
  }

  // Format duration from ISO 8601 to readable format
  formatDuration(duration: string): string {
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    
    if (!match) return '0:00';
    
    const hours = (match[1] || '').replace('H', '');
    const minutes = (match[2] || '').replace('M', '');
    const seconds = (match[3] || '').replace('S', '');
    
    const h = hours ? parseInt(hours) : 0;
    const m = minutes ? parseInt(minutes) : 0;
    const s = seconds ? parseInt(seconds) : 0;
    
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}

export const youtubeService = new YouTubeService();