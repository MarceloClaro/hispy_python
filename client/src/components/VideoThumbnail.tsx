import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

interface VideoThumbnailProps {
  videoSrc: string;
  onClick?: () => void;
  className?: string;
}

export default function VideoThumbnail({ videoSrc, onClick, className = "" }: VideoThumbnailProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const extractThumbnail = async () => {
      if (!videoRef.current || !canvasRef.current || !videoSrc) return;

      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Wait for video metadata to load
        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject(new Error("Failed to load video"));
          video.src = videoSrc;
        });

        // Seek to first frame (0.1s to avoid black frame)
        video.currentTime = 0.1;

        // Wait for seek to complete
        await new Promise<void>((resolve) => {
          video.onseeked = () => resolve();
        });

        // Draw frame to canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const thumbnailData = canvas.toDataURL('image/jpeg', 0.8);
          setThumbnail(thumbnailData);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Error extracting video thumbnail:', error);
        setIsLoading(false);
      }
    };

    extractThumbnail();
  }, [videoSrc]);

  return (
    <div className={`relative ${className}`}>
      {/* Hidden video and canvas for thumbnail extraction */}
      <video ref={videoRef} className="hidden" preload="metadata" />
      <canvas ref={canvasRef} className="hidden" />

      {/* Thumbnail display */}
      {isLoading ? (
        <div className="w-full aspect-video bg-background/50 border border-primary/20 rounded flex items-center justify-center">
          <div className="text-xs font-mono text-muted-foreground">Carregando...</div>
        </div>
      ) : thumbnail ? (
        <button
          onClick={onClick}
          className="relative w-full aspect-video overflow-hidden rounded border border-primary/30 hover:border-primary/60 transition-all group cursor-pointer"
        >
          <img
            src={thumbnail}
            alt="Video thumbnail"
            className="w-full h-full object-cover"
          />
          
          {/* Play overlay */}
          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-all flex items-center justify-center">
            <div className="bg-primary/90 rounded-full p-3 group-hover:scale-110 transition-transform">
              <Play className="w-6 h-6 text-primary-foreground fill-current" />
            </div>
          </div>

          {/* Duration badge */}
          <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-mono text-white">
            10s
          </div>
        </button>
      ) : (
        <div className="w-full aspect-video bg-background/50 border border-primary/20 rounded flex items-center justify-center">
          <div className="text-xs font-mono text-muted-foreground">Erro ao carregar</div>
        </div>
      )}
    </div>
  );
}
