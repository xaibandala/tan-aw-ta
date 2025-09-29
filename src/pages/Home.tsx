import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AOS from "aos";
import "aos/dist/aos.css";
import VideoCard from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Clock, Users, Sparkles, Search } from "lucide-react";
import { youtubeService, YouTubeVideo } from "@/services/youtube";
import { useYouTubeApi, YouTubeApiSetup } from "@/components/YouTubeApiSetup";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Home() {
  const navigate = useNavigate();
  const { config } = useYouTubeApi();
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    AOS.init({
      duration: 600,
      once: true,
      easing: "ease-out",
    });
  }, []);

  useEffect(() => {
    if (config.isConfigured) {
      youtubeService.setApiKey(config.apiKey!);
      fetchVideos();
    } else {
      setLoading(false);
    }
  }, [config, selectedCategory]);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const fetchedVideos = await youtubeService.getMostPopularVideos(20);
      setVideos(fetchedVideos);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const searchResults = await youtubeService.searchVideos(query, 20);
      const videoIds = searchResults
        .filter(result => result.id.videoId)
        .map(result => result.id.videoId)
        .join(',');
      
      if (videoIds) {
        const response = await fetch(
          `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds}&key=${config.apiKey}`
        );
        const data = await response.json();
        setVideos(data.items);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: "all", label: "All", icon: Sparkles },
    { value: "trending", label: "Trending", icon: TrendingUp },
    { value: "search", label: "Search", icon: Search },
  ];

  const formatVideoData = (video: YouTubeVideo) => ({
    id: typeof video.id === 'string' ? video.id : video.id.videoId,
    title: video.snippet.title,
    thumbnail: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium.url,
    channelName: video.snippet.channelTitle,
    channelAvatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(video.snippet.channelTitle)}&background=random`,
    views: parseInt(video.statistics?.viewCount || "0"),
    likes: parseInt(video.statistics?.likeCount || "0"),
    uploadedAt: new Date(video.snippet.publishedAt),
    duration: video.contentDetails ? youtubeService.formatDuration(video.contentDetails.duration) : "0:00",
  });

  if (!config.isConfigured) {
    return (
      <div className="min-h-screen bg-background">
        <section className="container mx-auto px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-8"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to <span className="gradient-text">tan aw ta</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Connect to YouTube API to discover and watch amazing videos
            </p>
          </motion.div>
          <YouTubeApiSetup onComplete={() => window.location.reload()} />
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="container mx-auto px-4 py-12 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Welcome to <span className="gradient-text">tan aw ta</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Discover, watch, and share amazing YouTube videos
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                size="lg"
                className="bg-gradient-primary hover:opacity-90 text-primary-foreground"
                onClick={() => navigate("/upload")}
              >
                Start Creating
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => navigate("/trending")}
              >
                Explore Trending
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
            <TabsList className="mb-8 bg-secondary">
              {categories.map((category) => (
                <TabsTrigger
                  key={category.value}
                  value={category.value}
                  className="gap-2"
                >
                  <category.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{category.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="all">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {videos.map((video, index) => (
                  <div
                    key={typeof video.id === 'string' ? video.id : video.id.videoId}
                    data-aos="fade-up"
                    data-aos-delay={index * 50}
                  >
                    <VideoCard
                      {...formatVideoData(video)}
                      onClick={() => navigate(`/youtube/${typeof video.id === 'string' ? video.id : video.id.videoId}`)}
                    />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="trending">
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">View trending videos on the trending page</p>
                <Button onClick={() => navigate("/trending")} className="bg-gradient-primary hover:opacity-90">
                  Go to Trending
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="search">
              <div className="max-w-2xl mx-auto mb-8">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const query = formData.get('search') as string;
                  if (query) handleSearch(query);
                }}>
                  <div className="flex gap-2">
                    <input
                      name="search"
                      type="text"
                      placeholder="Search YouTube videos..."
                      className="flex-1 px-4 py-2 rounded-lg border bg-background"
                    />
                    <Button type="submit" className="bg-gradient-primary hover:opacity-90">
                      Search
                    </Button>
                  </div>
                </form>
              </div>
              {videos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {videos.map((video, index) => (
                    <div
                      key={typeof video.id === 'string' ? video.id : video.id.videoId}
                      data-aos="fade-up"
                      data-aos-delay={index * 50}
                    >
                      <VideoCard
                        {...formatVideoData(video)}
                        onClick={() => navigate(`/youtube/${typeof video.id === 'string' ? video.id : video.id.videoId}`)}
                      />
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}

        {videos.length > 0 && (
          <div className="flex justify-center mt-12">
            <Button 
              variant="outline" 
              size="lg" 
              className="hover-lift"
              onClick={fetchVideos}
            >
              Refresh Videos
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}