import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Download, 
  SkipBack, SkipForward, Camera, ChevronLeft, ChevronRight, Brain
} from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Videos() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [selectedVideo, setSelectedVideo] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState([100]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  
  // Frame-by-frame analysis
  const [frameAnalysisMode, setFrameAnalysisMode] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [totalFrames, setTotalFrames] = useState(0);
  const [extractedFrames, setExtractedFrames] = useState<string[]>([]);
  
  // AI Analysis
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResults, setAnalysisResults] = useState<any>(null);
  const [showAnalysisResults, setShowAnalysisResults] = useState(false);
  
  // Buscar capturas com vídeos
  const { data: captures, isLoading } = trpc.capture.getAllCaptures.useQuery({ limit: 100 });
  
  // Filtrar apenas capturas que têm vídeos no campo videoData
  const videosCaptures = captures?.filter(c => 
    c.videoData && (c.videoData.startsWith('data:video') || c.videoData.startsWith('blob:'))
  ) || [];
  
  const selectedCapture = videosCaptures.find(c => c.id === selectedVideo);
  
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume[0] / 100;
    }
  }, [volume]);
  
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);
  
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
  
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };
  
  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.requestFullscreen();
      }
    }
  };
  
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };
  
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      // Calculate total frames (assuming 30 FPS)
      setTotalFrames(Math.floor(videoRef.current.duration * 30));
    }
  };
  
  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };
  
  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
    }
  };
  
  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
    }
  };
  
  const downloadVideo = () => {
    if (selectedCapture?.cameraImage) {
      const link = document.createElement('a');
      link.href = selectedCapture.cameraImage;
      link.download = `video_${selectedCapture.id}.webm`;
      link.click();
    }
  };
  
  // Frame-by-frame analysis
  const enterFrameAnalysis = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setFrameAnalysisMode(true);
    videoRef.current.pause();
    setIsPlaying(false);
    
    // Extract frames
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const frames: string[] = [];
    const fps = 30;
    const frameCount = Math.floor(video.duration * fps);
    
    for (let i = 0; i < frameCount; i++) {
      video.currentTime = i / fps;
      await new Promise(resolve => {
        video.onseeked = resolve;
      });
      
      ctx.drawImage(video, 0, 0);
      frames.push(canvas.toDataURL('image/jpeg', 0.8));
      
      // Limit to 100 frames for performance
      if (i >= 99) break;
    }
    
    setExtractedFrames(frames);
    setCurrentFrame(0);
  };
  
  const exitFrameAnalysis = () => {
    setFrameAnalysisMode(false);
    setExtractedFrames([]);
  };
  
  const previousFrame = () => {
    setCurrentFrame(Math.max(0, currentFrame - 1));
  };
  
  const nextFrame = () => {
    setCurrentFrame(Math.min(extractedFrames.length - 1, currentFrame + 1));
  };
  
  const downloadFrame = () => {
    if (extractedFrames[currentFrame]) {
      const link = document.createElement('a');
      link.href = extractedFrames[currentFrame];
      link.download = `frame_${currentFrame}.jpg`;
      link.click();
    }
  };
  
  // Mutation for frame analysis
  const analyzeFramesMutation = trpc.frames.analyze.useMutation();
  
  // AI Analysis of all frames
  const analyzeAllFramesWithAI = async () => {
    if (!videoRef.current || !canvasRef.current || !selectedCapture) return;
    
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Extract frames (1 frame per second)
      const fps = 1;
      const frameCount = Math.floor(video.duration * fps);
      const frames: string[] = [];
      
      for (let i = 0; i < frameCount; i++) {
        video.currentTime = i / fps;
        await new Promise(resolve => {
          video.onseeked = resolve;
        });
        
        ctx.drawImage(video, 0, 0);
        frames.push(canvas.toDataURL('image/jpeg', 0.8));
        
        setAnalysisProgress(Math.floor((i / frameCount) * 40));
      }
      
      // Call real Gemini Vision API through Flask
      setAnalysisProgress(50);
      
      const result = await analyzeFramesMutation.mutateAsync({
        frames,
        captureId: selectedCapture.id,
        ipAddress: selectedCapture.ipAddress || undefined
      });
      
      setAnalysisProgress(90);
      
      // Check if analysis was successful
      if (!result.success) {
        throw new Error(result.error || 'Erro na análise de frames');
      }
      
      // Generate consolidated report with real analysis
      const report = {
        totalFrames: result.totalFrames || frames.length,
        captureId: selectedCapture.id,
        ipAddress: result.ipAddress || selectedCapture.ipAddress,
        timestamp: selectedCapture.capturedAt,
        frames: result.frames || [],
        sherlockInsights: result.sherlockInsights || [],
        riskLevel: result.riskLevel || "UNKNOWN",
        summary: result.summary || `Análise completa de ${frames.length} frames do vídeo forense.`
      };
      
      setAnalysisProgress(100);
      setAnalysisResults(report);
      setShowAnalysisResults(true);
      
    } catch (error) {
      console.error('Erro na análise:', error);
      alert('Erro ao analisar frames. Verifique o console.');
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-primary font-mono">CARREGANDO VÍDEOS...</div>
      </div>
    );
  }
  
  if (videosCaptures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-primary font-mono">NENHUM VÍDEO ENCONTRADO</div>
        <div className="text-sm text-gray-400">
          Vídeos serão exibidos aqui após captura via link forense
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-primary font-mono">
          VISUALIZADOR DE VÍDEOS FORENSES
        </h1>
        <div className="text-sm text-gray-400">
          {videosCaptures.length} vídeos disponíveis
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lista de vídeos */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-primary font-mono">VÍDEOS CAPTURADOS</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {videosCaptures.map((capture) => (
                <button
                  key={capture.id}
                  onClick={() => {
                    setSelectedVideo(capture.id);
                    setFrameAnalysisMode(false);
                    setExtractedFrames([]);
                  }}
                  className={`w-full p-4 border rounded-lg text-left transition-colors ${
                    selectedVideo === capture.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="font-mono text-sm text-primary">#{capture.id}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    IP: {capture.ipAddress}
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(capture.capturedAt).toLocaleString('pt-BR')}
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Player de vídeo */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-primary font-mono flex items-center justify-between">
              <span>
                {frameAnalysisMode ? 'ANÁLISE QUADRO A QUADRO' : 'PLAYER DE VÍDEO'}
              </span>
              {selectedCapture && (
                <span className="text-sm">Captura #{selectedCapture.id}</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedCapture ? (
              <div className="flex items-center justify-center h-96 border border-border rounded-lg">
                <div className="text-gray-400 font-mono">
                  Selecione um vídeo para visualizar
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Video/Frame display */}
                <div className="relative bg-black rounded-lg overflow-hidden">
                  {frameAnalysisMode && extractedFrames.length > 0 ? (
                    <img
                      src={extractedFrames[currentFrame]}
                      alt={`Frame ${currentFrame}`}
                      className="w-full h-auto"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      src={selectedCapture.videoData || ''}
                      className="w-full h-auto"
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onEnded={() => setIsPlaying(false)}
                    />
                  )}
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                
                {/* Controls */}
                {frameAnalysisMode ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={previousFrame}
                        disabled={currentFrame === 0}
                      >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Anterior
                      </Button>
                      <div className="text-sm font-mono">
                        Frame {currentFrame + 1} / {extractedFrames.length}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={nextFrame}
                        disabled={currentFrame === extractedFrames.length - 1}
                      >
                        Próximo
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                    
                    <Slider
                      value={[currentFrame]}
                      onValueChange={(value) => setCurrentFrame(value[0])}
                      max={extractedFrames.length - 1}
                      step={1}
                      className="w-full"
                    />
                    
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadFrame}
                        className="flex-1"
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Baixar Frame
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={exitFrameAnalysis}
                        className="flex-1"
                      >
                        Voltar ao Player
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Timeline */}
                    <div className="space-y-2">
                      <Slider
                        value={[currentTime]}
                        onValueChange={handleSeek}
                        max={duration}
                        step={0.1}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-400 font-mono">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                    
                    {/* Playback controls */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={skipBackward}
                        >
                          <SkipBack className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={togglePlay}
                        >
                          {isPlaying ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={skipForward}
                        >
                          <SkipForward className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <select
                          value={playbackRate}
                          onChange={(e) => setPlaybackRate(Number(e.target.value))}
                          className="bg-background border border-border rounded px-2 py-1 text-sm"
                        >
                          <option value={0.25}>0.25x</option>
                          <option value={0.5}>0.5x</option>
                          <option value={1}>1x</option>
                          <option value={1.5}>1.5x</option>
                          <option value={2}>2x</option>
                        </select>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={toggleMute}
                        >
                          {isMuted ? (
                            <VolumeX className="h-4 w-4" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </Button>
                        <div className="w-24">
                          <Slider
                            value={volume}
                            onValueChange={setVolume}
                            max={100}
                            step={1}
                          />
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={toggleFullscreen}
                        >
                          <Maximize className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={enterFrameAnalysis}
                        disabled={isAnalyzing}
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Análise Quadro a Quadro
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadVideo}
                        disabled={isAnalyzing}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Baixar Vídeo
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={analyzeAllFramesWithAI}
                        disabled={isAnalyzing}
                        className="col-span-2 bg-primary hover:bg-primary/90"
                      >
                        {isAnalyzing ? (
                          <>
                            <div className="animate-spin h-4 w-4 mr-2 border-2 border-background border-t-transparent rounded-full" />
                            ANALISANDO... {analysisProgress}%
                          </>
                        ) : (
                          <>
                            <Brain className="h-4 w-4 mr-2" />
                            ANÁLISE IA DE TODOS OS FRAMES
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
                
                {/* Metadata */}
                <Card className="bg-background/50">
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400">IP Address</div>
                        <div className="font-mono text-primary">{selectedCapture.ipAddress}</div>
                      </div>
                      <div>
                        <div className="text-gray-400">Data/Hora</div>
                        <div className="font-mono">
                          {new Date(selectedCapture.capturedAt).toLocaleString('pt-BR')}
                        </div>
                      </div>
                      {selectedCapture.latitude && selectedCapture.longitude && (
                        <>
                          <div>
                            <div className="text-gray-400">Latitude</div>
                            <div className="font-mono">{selectedCapture.latitude}</div>
                          </div>
                          <div>
                            <div className="text-gray-400">Longitude</div>
                            <div className="font-mono">{selectedCapture.longitude}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* AI Analysis Results Modal */}
      {showAnalysisResults && analysisResults && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowAnalysisResults(false)}>
          <div className="bg-background border border-primary/30 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-background border-b border-primary/30 p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-primary">RELATÓRIO DE ANÁLISE IA</h2>
              <Button variant="ghost" size="sm" onClick={() => setShowAnalysisResults(false)}>
                ×
              </Button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Summary */}
              <Card className="bg-primary/10 border-primary/30">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Brain className="h-8 w-8 text-primary" />
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2">RESUMO EXECUTIVO</h3>
                      <p className="text-sm text-muted-foreground">{analysisResults.summary}</p>
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        <div>
                          <div className="text-xs text-gray-400">Total de Frames</div>
                          <div className="text-2xl font-bold text-primary">{analysisResults.totalFrames}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">Nível de Risco</div>
                          <div className={`text-2xl font-bold ${
                            analysisResults.riskLevel === 'HIGH' ? 'text-destructive' :
                            analysisResults.riskLevel === 'MEDIUM' ? 'text-yellow-500' :
                            'text-green-500'
                          }`}>{analysisResults.riskLevel}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-400">IP Address</div>
                          <div className="text-lg font-mono text-primary">{analysisResults.ipAddress}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Sherlock Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-primary">INSIGHTS SHERLOCK</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysisResults.sherlockInsights.map((insight: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        <span className="text-sm">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
              
              {/* Frames Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-primary">ANÁLISE DETALHADA DOS FRAMES</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {analysisResults.frames.map((frame: any) => (
                      <div key={frame.frameNumber} className="border border-primary/30 rounded-lg p-3 space-y-2">
                        <img src={frame.imageData} alt={`Frame ${frame.frameNumber}`} className="w-full rounded" />
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-primary">Frame #{frame.frameNumber}</span>
                            <span className="text-xs text-gray-400">{frame.timestamp}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{frame.analysis}</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary" style={{width: `${frame.confidence}%`}} />
                            </div>
                            <span className="text-xs font-mono">{frame.confidence}%</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              {/* Download Button */}
              <div className="flex justify-end">
                <Button className="bg-primary hover:bg-primary/90">
                  <Download className="h-4 w-4 mr-2" />
                  BAIXAR RELATÓRIO COMPLETO
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
