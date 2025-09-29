import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Eye, ThumbsUp, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Card } from "@/components/ui/card";

interface VideoCardProps {
  id: string;
  title: string;
  thumbnail: string;
  channelName: string;
  channelAvatar: string;
  views: number;
  likes: number;
  uploadedAt: Date;
  duration: string;
  onClick: () => void;
}

export default function VideoCard({
  title,
  thumbnail,
  channelName,
  channelAvatar,
  views,
  likes,
  uploadedAt,
  duration,
  onClick,
}: VideoCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const formatViews = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card 
        className="overflow-hidden cursor-pointer bg-card hover:bg-card-hover transition-colors duration-200 border-0 shadow-sm hover:shadow-lg"
        onClick={onClick}
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img
            src={thumbnail}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300"
            style={{ transform: isHovered ? "scale(1.05)" : "scale(1)" }}
          />
          
          {/* Duration badge */}
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
            {duration}
          </div>
          
          {/* Play overlay on hover */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: isHovered ? 1 : 0.8 }}
              className="bg-primary/90 rounded-full p-4"
            >
              <Play className="w-8 h-8 text-primary-foreground fill-primary-foreground" />
            </motion.div>
          </motion.div>
        </div>

        <div className="p-3">
          <div className="flex gap-3">
            <img
              src={channelAvatar}
              alt={channelName}
              className="w-9 h-9 rounded-full object-cover flex-shrink-0"
            />
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm line-clamp-2 mb-1">
                {title}
              </h3>
              
              <p className="text-xs text-muted-foreground mb-1">
                {channelName}
              </p>
              
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {formatViews(views)} views
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDistanceToNow(uploadedAt, { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}