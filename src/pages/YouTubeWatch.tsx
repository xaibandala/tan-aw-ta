import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import VideoCard from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Download,
  Flag,
  MoreVertical,
  Bell,
  MessageSquare,
  ExternalLink,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { youtubeService, YouTubeVideo, YouTubeComment, YouTubeSearchResult } from "@/services/youtube";
import { useToast } from "@/hooks/use-toast";

export default function YouTubeWatch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [video, setVideo] = useState<YouTubeVideo | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<YouTubeSearchResult[]>([]);
  const [comments, setComments] = useState<YouTubeComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comment, setComment] = useState("");
  const [showDescription, setShowDescription] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (youtubeService.isConfigured() && id) {
      fetchVideoData();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchVideoData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch video details
      const videoData = await youtubeService.getVideoDetails(id!);
      setVideo(videoData);
      
      // Fetch comments
      try {
        const videoComments = await youtubeService.getVideoComments(id!);
        setComments(videoComments);
      } catch (err) {
        console.log("Comments disabled or unavailable for this video");
      }
      
      // Search for related videos using the video title
      try {
        const related = await youtubeService.searchVideos(videoData.snippet.title, 10);
        setRelatedVideos(related.filter(v => v.id.videoId !== id));
      } catch (err) {
        console.log("Could not fetch related videos");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch video");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = () => {
    if (disliked) setDisliked(false);
    setLiked(!liked);
    toast({
      title: liked ? "Removed like" : "Liked video",
      description: "Your preference has been saved",
    });
  };

  const handleDislike = () => {
    if (liked) setLiked(false);
    setDisliked(!disliked);
  };

  const formatViews = (count: string | number) => {
    const num = typeof count === 'string' ? parseInt(count) : count;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (!youtubeService.isConfigured()) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center mb-8">Configure YouTube API</h1>
          {!youtubeService.isConfigured() && (
            <Alert className="mb-6">
              <AlertDescription>
                YouTube API key not configured. Please set VITE_YOUTUBE_API_KEY in your .env file to enable video playback.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Skeleton className="aspect-video w-full mb-4" />
              <Skeleton className="h-8 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-4" />
              <Skeleton className="h-20 w-full" />
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-6 w-32 mb-4" />
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full mb-4" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-background py-12">
        <div className="container mx-auto px-4">
          <Alert variant="destructive" className="max-w-2xl mx-auto">
            <AlertDescription>{error || "Video not found"}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* YouTube Embed */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="aspect-video w-full rounded-lg overflow-hidden bg-black"
            >
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${id}?autoplay=0`}
                title={video.snippet.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </motion.div>

            {/* Video Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="mt-4"
            >
              <h1 className="text-2xl font-bold mb-2">{video.snippet.title}</h1>
              
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatViews(video.statistics?.viewCount || "0")} views</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(new Date(video.snippet.publishedAt), { addSuffix: true })}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={liked ? "default" : "outline"}
                    size="sm"
                    onClick={handleLike}
                    className="gap-2"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {formatViews(parseInt(video.statistics?.likeCount || "0") + (liked ? 1 : 0))}
                  </Button>
                  
                  <Button
                    variant={disliked ? "default" : "outline"}
                    size="sm"
                    onClick={handleDislike}
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </Button>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2"
                    onClick={() => {
                      navigator.clipboard.writeText(`https://youtube.com/watch?v=${id}`);
                      toast({
                        title: "Link copied!",
                        description: "YouTube link copied to clipboard",
                      });
                    }}
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => window.open(`https://youtube.com/watch?v=${id}`, '_blank')}
                  >
                    <ExternalLink className="w-4 h-4" />
                    YouTube
                  </Button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Flag className="w-4 h-4 mr-2" />
                        Report
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <Separator className="mb-4" />

              {/* Channel Info */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage 
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(video.snippet.channelTitle)}&background=random`} 
                    />
                    <AvatarFallback>{video.snippet.channelTitle[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{video.snippet.channelTitle}</h3>
                    <p className="text-sm text-muted-foreground">
                      YouTube Channel
                    </p>
                  </div>
                </div>

                <Button
                  variant={subscribed ? "secondary" : "default"}
                  onClick={() => {
                    setSubscribed(!subscribed);
                    toast({
                      title: subscribed ? "Unsubscribed" : "Subscribed!",
                      description: subscribed 
                        ? "You've unsubscribed from this channel" 
                        : "You'll be notified of new videos",
                    });
                  }}
                  className={subscribed ? "" : "bg-gradient-primary hover:opacity-90"}
                >
                  {subscribed ? (
                    <>
                      <Bell className="w-4 h-4 mr-2" />
                      Subscribed
                    </>
                  ) : (
                    "Subscribe"
                  )}
                </Button>
              </div>

              {/* Description */}
              <Card className="p-4 mb-6">
                <div className={showDescription ? "" : "line-clamp-3"}>
                  <p className="whitespace-pre-wrap">{video.snippet.description}</p>
                </div>
                {video.snippet.description.length > 200 && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setShowDescription(!showDescription)}
                    className="mt-2 p-0 h-auto"
                  >
                    {showDescription ? "Show less" : "Show more"}
                  </Button>
                )}
              </Card>

              {/* Comments Section */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {video.statistics?.commentCount ? formatViews(video.statistics.commentCount) : ""} Comments
                </h2>

                {/* Add Comment */}
                <div className="flex gap-3 mb-6">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Add a comment..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="mb-2"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setComment("")}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        disabled={!comment.trim()}
                        className="bg-gradient-primary hover:opacity-90"
                        onClick={() => {
                          toast({
                            title: "Comment posted!",
                            description: "Your comment has been added",
                          });
                          setComment("");
                        }}
                      >
                        Comment
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3"
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={comment.snippet.topLevelComment.snippet.authorProfileImageUrl} />
                        <AvatarFallback>
                          {comment.snippet.topLevelComment.snippet.authorDisplayName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">
                            {comment.snippet.topLevelComment.snippet.authorDisplayName}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(
                              new Date(comment.snippet.topLevelComment.snippet.publishedAt), 
                              { addSuffix: true }
                            )}
                          </span>
                        </div>
                        <p className="text-sm mb-2 whitespace-pre-wrap">
                          {comment.snippet.topLevelComment.snippet.textDisplay}
                        </p>
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" size="sm" className="h-auto p-0">
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            {comment.snippet.topLevelComment.snippet.likeCount}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-auto p-0">
                            <ThumbsDown className="w-3 h-3" />
                          </Button>
                          {comment.snippet.totalReplyCount > 0 && (
                            <Button variant="ghost" size="sm" className="h-auto p-0">
                              View {comment.snippet.totalReplyCount} replies
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar - Related Videos */}
          <div className="lg:col-span-1">
            <h2 className="text-lg font-semibold mb-4">Related Videos</h2>
            <div className="space-y-4">
              {relatedVideos.map((video, index) => (
                <motion.div
                  key={video.id.videoId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <VideoCard
                    id={video.id.videoId!}
                    title={video.snippet.title}
                    thumbnail={video.snippet.thumbnails.high?.url || video.snippet.thumbnails.medium.url}
                    channelName={video.snippet.channelTitle}
                    channelAvatar={`https://ui-avatars.com/api/?name=${encodeURIComponent(video.snippet.channelTitle)}&background=random`}
                    views={0}
                    likes={0}
                    uploadedAt={new Date(video.snippet.publishedAt)}
                    duration="0:00"
                    onClick={() => navigate(`/youtube/${video.id.videoId}`)}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}