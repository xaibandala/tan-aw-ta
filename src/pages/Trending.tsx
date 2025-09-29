import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AOS from "aos";
import "aos/dist/aos.css";
import VideoCard from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Clock, Users, Sparkles, Music, Gamepad, Film } from "lucide-react";
import { youtubeService, YouTubeVideo } from "@/services/youtube";
import { useYouTubeApi, YouTubeApiSetup } from "@/components/YouTubeApiSetup";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Trending() {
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
      fetchTrendingVideos();
    } else {
      setLoading(false);
    }
  }, [config, selectedCategory]);

  const fetchTrendingVideos = async () => {
    setLoading(true);
    setError(null);
    
    try {
      let fetchedVideos: YouTubeVideo[] = [];
      
      switch (selectedCategory) {
        case "music":
          fetchedVideos = await youtubeService.getTrendingByCategory("10"); // Music category
          break;
        case "gaming":
          fetchedVideos = await youtubeService.getTrendingByCategory("20"); // Gaming category
          break;
        case "entertainment":
          fetchedVideos = await youtubeService.getTrendingByCategory("24"); // Entertainment
          break;
        case "all":
        default:
          fetchedVideos = await youtubeService.getMostPopularVideos(24);
          break;
      }
      
      setVideos(fetchedVideos);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch videos");
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: "all", label: "All Trending", icon: TrendingUp },
    { value: "music", label: "Music", icon: Music },
    { value: "gaming", label: "Gaming", icon: Gamepad },
    { value: "entertainment", label: "Entertainment", icon: Film },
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
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center mb-8">Trending Videos</h1>
          <YouTubeApiSetup onComplete={() => window.location.reload()} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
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
              <span className="gradient-text">Trending</span> on YouTube
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Discover what's popular right now across YouTube
            </p>
          </motion.div>
        </div>
      </section>

      {/* Video Feed */}
      <section className="container mx-auto px-4 py-8">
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

          <TabsContent value={selectedCategory}>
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

        {/* Load More */}
        {videos.length > 0 && (
          <div className="flex justify-center mt-12">
            <Button 
              variant="outline" 
              size="lg" 
              className="hover-lift"
              onClick={fetchTrendingVideos}
            >
              Refresh Trending
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}