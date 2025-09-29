import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import VideoCard from "@/components/VideoCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { youtubeService, YouTubeVideo } from "@/services/youtube";
import { useYouTubeApi } from "@/components/YouTubeApiSetup";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const { config } = useYouTubeApi();
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query && config.isConfigured) {
      youtubeService.setApiKey(config.apiKey!);
      handleSearch(query);
    } else {
      setLoading(false);
    }
  }, [query, config]);

  const handleSearch = async (searchQuery: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const searchResults = await youtubeService.searchVideos(searchQuery, 20);
      const videoIds = searchResults
        .filter(result => result.id.videoId)
        .map(result => result.id.videoId)
        .join(',');
      
      if (videoIds) {
        const response = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${config.apiKey}`
        );
        const data = await response.json();
        setVideos(data.items || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  if (!query) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Search Results</h1>
          <p className="text-muted-foreground">Please enter a search query.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        Search Results for "{query}"
      </h1>

      {!config.isConfigured && (
        <Alert className="mb-6">
          <AlertDescription>
            YouTube API key not configured. Please set up your API key to enable search functionality.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert className="mb-6" variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-video w-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.snippet.title}
              thumbnail={video.snippet.thumbnails.medium?.url || video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default.url}
              channelName={video.snippet.channelTitle}
              channelAvatar="" // You can fetch channel avatar if needed
              views={parseInt(video.statistics?.viewCount || '0')}
              likes={parseInt(video.statistics?.likeCount || '0')}
              uploadedAt={new Date(video.snippet.publishedAt)}
              duration={video.contentDetails?.duration || '0:00'}
              onClick={() => navigate(`/youtube/${video.id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No videos found for "{query}"
          </p>
        </div>
      )}
    </div>
  );
}
