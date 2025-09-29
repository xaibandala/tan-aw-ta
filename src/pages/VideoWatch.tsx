import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import VideoPlayer from "@/components/VideoPlayer";
import VideoCard from "@/components/VideoCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Download,
  Flag,
  MoreVertical,
  Bell,
  MessageSquare,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Mock data
const videoData = {
  id: "1",
  title: "Building a Modern Web App with React and TypeScript",
  description: "In this comprehensive tutorial, we'll walk through building a modern web application using React and TypeScript. We'll cover best practices, component architecture, state management, and deployment strategies. Perfect for developers looking to level up their React skills!",
  videoUrl: "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4",
  thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1280&h=720&fit=crop",
  channelName: "TechMaster Pro",
  channelAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
  subscribers: 125000,
  views: 152000,
  likes: 8500,
  dislikes: 120,
  uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
};

const comments = [
  {
    id: "1",
    author: "John Developer",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    content: "This tutorial is exactly what I needed! Clear explanations and great examples.",
    likes: 45,
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
  },
  {
    id: "2",
    author: "Sarah Code",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop",
    content: "Thank you for this! Can you make a video about testing strategies next?",
    likes: 23,
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
];

const relatedVideos = [
  {
    id: "2",
    title: "Advanced TypeScript Patterns",
    thumbnail: "https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=360&h=200&fit=crop",
    channelName: "TechMaster Pro",
    channelAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    views: 89000,
    likes: 4200,
    uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    duration: "22:18",
  },
  {
    id: "3",
    title: "React Performance Optimization",
    thumbnail: "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=360&h=200&fit=crop",
    channelName: "React Masters",
    channelAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    views: 45000,
    likes: 2800,
    uploadedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    duration: "28:15",
  },
];

export default function VideoWatch() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [comment, setComment] = useState("");
  const [showDescription, setShowDescription] = useState(false);

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, [id]);

  const handleLike = () => {
    if (disliked) setDisliked(false);
    setLiked(!liked);
  };

  const handleDislike = () => {
    if (liked) setLiked(false);
    setDisliked(!disliked);
  };

  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Video Player */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <VideoPlayer src={videoData.videoUrl} poster={videoData.thumbnail} />
            </motion.div>

            {/* Video Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="mt-4"
            >
              <h1 className="text-2xl font-bold mb-2">{videoData.title}</h1>
              
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatViews(videoData.views)} views</span>
                  <span>•</span>
                  <span>{formatDistanceToNow(videoData.uploadedAt, { addSuffix: true })}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant={liked ? "default" : "outline"}
                    size="sm"
                    onClick={handleLike}
                    className="gap-2"
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {formatViews(videoData.likes + (liked ? 1 : 0))}
                  </Button>
                  
                  <Button
                    variant={disliked ? "default" : "outline"}
                    size="sm"
                    onClick={handleDislike}
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </Button>

                  <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>

                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="w-4 h-4" />
                    Download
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
                    <AvatarImage src={videoData.channelAvatar} />
                    <AvatarFallback>{videoData.channelName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{videoData.channelName}</h3>
                    <p className="text-sm text-muted-foreground">
                      {formatViews(videoData.subscribers)} subscribers
                    </p>
                  </div>
                </div>

                <Button
                  variant={subscribed ? "secondary" : "default"}
                  onClick={() => setSubscribed(!subscribed)}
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
                <div className={showDescription ? "" : "line-clamp-2"}>
                  {videoData.description}
                </div>
                <Button
                  variant="link"
                  size="sm"
                  onClick={() => setShowDescription(!showDescription)}
                  className="mt-2 p-0 h-auto"
                >
                  {showDescription ? "Show less" : "Show more"}
                </Button>
              </Card>

              {/* Comments Section */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  {comments.length} Comments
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
                        <AvatarImage src={comment.avatar} />
                        <AvatarFallback>{comment.author[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{comment.author}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(comment.timestamp, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm mb-2">{comment.content}</p>
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" size="sm" className="h-auto p-0">
                            <ThumbsUp className="w-3 h-3 mr-1" />
                            {comment.likes}
                          </Button>
                          <Button variant="ghost" size="sm" className="h-auto p-0">
                            <ThumbsDown className="w-3 h-3" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-auto p-0">
                            Reply
                          </Button>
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
                  key={video.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <VideoCard
                    {...video}
                    onClick={() => navigate(`/video/${video.id}`)}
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