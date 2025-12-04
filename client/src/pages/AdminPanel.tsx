import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, MessageSquare, MapPin, Camera, Database, 
  Download, ExternalLink, Phone, Mail, Clock, Shield, Trash2, Brain, Bell
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { MapView } from "@/components/Map";
import { InvestigationSheet } from "@/components/InvestigationSheet";
import { ImageGallery } from "@/components/ImageGallery";
import VideoThumbnail from "@/components/VideoThumbnail";
import { SherlockAnalysisDialog } from "@/components/SherlockAnalysisDialog";
import { toast } from "sonner";

export default function AdminPanel() {
  const [selectedCapture, setSelectedCapture] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showInvestigationSheet, setShowInvestigationSheet] = useState(false);
  const [investigationCaptureId, setInvestigationCaptureId] = useState<number | null>(null);
  const [lastCheckTime, setLastCheckTime] = useState(new Date().toISOString());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Filtros
  const [filterIP, setFilterIP] = useState("");
  const [filterDateStart, setFilterDateStart] = useState("");
  const [filterDateEnd, setFilterDateEnd] = useState("");
  const [filterHasPhotos, setFilterHasPhotos] = useState(false);
  const [filterHasGPS, setFilterHasGPS] = useState(false);
  
  // Sherlock Analysis
  const [sherlockDialogOpen, setSherlockDialogOpen] = useState(false);
  const [sherlockCaptureId, setSherlockCaptureId] = useState<number | null>(null);
  const [sherlockAnalysis, setSherlockAnalysis] = useState<any>(null);
  
  // Sherlock Health Check
  const [sherlockOnline, setSherlockOnline] = useState(false);
  const [sherlockAgents, setSherlockAgents] = useState(0);
  
  // Buscar todas as capturas forenses
  const { data: captures, isLoading, error, refetch } = trpc.capture.getAllCaptures.useQuery(
    { limit: 100 },
    {
      retry: 3,
      retryDelay: 1000,
    }
  );

  // Polling para novas capturas (a cada 10 segundos)
  const { data: newCapturesData } = trpc.capture.checkNewCaptures.useQuery(
    { lastCheckTime },
    {
      refetchInterval: 10000, // Poll every 10 seconds
      refetchIntervalInBackground: true,
    }
  );

  // Detectar novas capturas e mostrar notificações
  useEffect(() => {
    if (newCapturesData?.hasNew && newCapturesData.newCaptures && newCapturesData.newCaptures.length > 0) {
      // Tocar som de alerta
      if (audioRef.current) {
        audioRef.current.play().catch(() => {});
      }

      // Mostrar notificação para cada captura nova
      newCapturesData.newCaptures.forEach((capture: any) => {
        toast.success(
          `🚨 Nova Captura Recebida!`,
          {
            description: `Dispositivo: ${capture.deviceInfo?.substring(0, 50) || 'Desconhecido'}\nIP: ${capture.ipAddress || 'N/A'}\nHorário: ${new Date(capture.capturedAt).toLocaleString('pt-BR')}`,
            duration: 10000,
          }
        );
      });

      // Atualizar lista de capturas
      refetch();
      setLastCheckTime(new Date().toISOString());
    }
  }, [newCapturesData, refetch]);
  
  // Health check do Sherlock (polling a cada 10s)
  useEffect(() => {
    const checkSherlockHealth = async () => {
      try {
        const response = await fetch('http://localhost:5001/health');
        if (response.ok) {
          const data = await response.json();
          setSherlockOnline(true);
          setSherlockAgents(data.sherlock_agents || 0);
        } else {
          setSherlockOnline(false);
        }
      } catch (error) {
        setSherlockOnline(false);
      }
    };
    
    // Check imediato
    checkSherlockHealth();
    
    // Polling a cada 10s
    const interval = setInterval(checkSherlockHealth, 10000);
    
    return () => clearInterval(interval);
  }, []);
  
  // Sherlock Analysis
  const [sherlockLoading, setSherlockLoading] = useState(false);
  
  const handleSherlockAnalysis = async (captureId: number, forceReanalyze = false) => {
    const maxRetries = 3;
    let attempt = 0;
    
    try {
      setSherlockLoading(true);
      setSherlockCaptureId(captureId);
      setSherlockDialogOpen(true);
      
      // Buscar dados da captura
      const capture = captures?.find((c: any) => c.id === captureId);
      if (!capture) {
        throw new Error('Captura não encontrada');
      }
      
      // Verificar cache (se não for forçar reanálise)
      if (!forceReanalyze && capture.sherlockCache && capture.sherlockAnalyzedAt) {
        const analyzedAt = new Date(capture.sherlockAnalyzedAt);
        const minutesAgo = Math.floor((Date.now() - analyzedAt.getTime()) / 60000);
        
        toast.info(`Usando análise em cache (${minutesAgo} min atrás)`);
        setSherlockAnalysis(capture.sherlockCache);
        return;
      }
      
      // Executar análise com retry
      const attemptAnalysis = async (): Promise<any> => {
        attempt++;
        
        try {
          const response = await fetch('http://localhost:5001/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ capture }),
            signal: AbortSignal.timeout(30000)
          });
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          return await response.json();
          
        } catch (error: any) {
          if (attempt < maxRetries) {
            const delay = Math.pow(2, attempt - 1) * 1000;
            toast.info(`Tentando novamente... (${attempt}/${maxRetries})`, {
              duration: delay
            });
            await new Promise(resolve => setTimeout(resolve, delay));
            return attemptAnalysis();
          }
          throw error;
        }
      };
      
      const result = await attemptAnalysis();
      setSherlockAnalysis(result);
      
      // Salvar no cache via tRPC
      await fetch(`http://localhost:3000/api/trpc/capture.updateSherlockCache`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          json: {
            captureId,
            sherlockCache: result,
            sherlockAnalyzedAt: new Date().toISOString()
          }
        })
      });
      
      if (attempt > 1) {
        toast.success(`Análise concluída após ${attempt} tentativas`);
      } else if (forceReanalyze) {
        toast.success('Reanálise concluída com sucesso');
      }
      
      // Atualizar lista de capturas
      refetch();
      
    } catch (error: any) {
      toast.error('Erro ao executar análise Sherlock', {
        description: error.message || 'Falha após 3 tentativas'
      });
    } finally {
      setSherlockLoading(false);
    }
  };
  
  // Mutation para deletar todos os dados
  const deleteAllMutation = trpc.cleanup.deleteAll.useMutation({
    onSuccess: (result) => {
      alert(result.message);
      refetch();
      setShowDeleteConfirm(false);
    },
    onError: (error) => {
      alert(`Erro: ${error.message}`);
    }
  });
  
  // Filtrar capturas
  const filteredCaptures = captures?.filter((capture: any) => {
    // Filtro por IP
    if (filterIP && !capture.ipAddress?.includes(filterIP)) {
      return false;
    }
    
    // Filtro por data
    if (filterDateStart) {
      const captureDate = new Date(capture.capturedAt);
      const startDate = new Date(filterDateStart);
      if (captureDate < startDate) return false;
    }
    
    if (filterDateEnd) {
      const captureDate = new Date(capture.capturedAt);
      const endDate = new Date(filterDateEnd);
      endDate.setHours(23, 59, 59); // End of day
      if (captureDate > endDate) return false;
    }
    
    // Filtro por fotos
    if (filterHasPhotos && !capture.cameraImage) {
      return false;
    }
    
    // Filtro por GPS
    if (filterHasGPS && (!capture.latitude || !capture.longitude)) {
      return false;
    }
    
    return true;
  }) || [];
  
  const handleDeleteAll = () => {
    if (showDeleteConfirm) {
      deleteAllMutation.mutate();
    } else {
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 5000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-primary font-mono">CARREGANDO DADOS FORENSES...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-red-500 font-mono">ERRO AO CARREGAR DADOS</div>
        <div className="text-sm text-gray-400">{error.message}</div>
        <Button onClick={() => refetch()}>TENTAR NOVAMENTE</Button>
      </div>
    );
  }

  if (!captures || captures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="text-primary font-mono">NENHUMA CAPTURA ENCONTRADA</div>
        <Button onClick={() => refetch()}>ATUALIZAR</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="PAINEL DE ADMINISTRAÇÃO">
            PAINEL DE ADMINISTRAÇÃO
          </h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">
            VISUALIZAÇÃO DE DADOS FORENSES COLETADOS // ANÁLISE COMPLETA
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Badge Status Sherlock */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md border font-mono text-xs ${
            sherlockOnline 
              ? 'bg-green-500/10 border-green-500/30 text-green-500' 
              : 'bg-red-500/10 border-red-500/30 text-red-500'
          }`}>
            <div className={`w-2 h-2 rounded-full animate-pulse ${
              sherlockOnline ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className="font-bold">
              {sherlockOnline ? '🟢 SHERLOCK ONLINE' : '🔴 SHERLOCK OFFLINE'}
            </span>
            {sherlockOnline && sherlockAgents > 0 && (
              <span className="text-muted-foreground">({sherlockAgents} agentes)</span>
            )}
          </div>
          
          <div className="flex gap-2">
          <Button 
            variant="outline" 
            className="border-red-500/50 text-red-500 hover:bg-red-500/10 font-mono text-xs"
            onClick={handleDeleteAll}
          >
            <Trash2 className="w-3 h-3 mr-2" />
            {showDeleteConfirm ? 'CONFIRMAR LIMPEZA?' : 'LIMPAR DADOS'}
          </Button>
          <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs">
            <Download className="w-3 h-3 mr-2" />
            EXPORTAR RELATÓRIO
          </Button>
          <Button 
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono text-xs font-bold"
            onClick={() => {
              if (captures && captures.length > 0) {
                setInvestigationCaptureId(captures[0].id);
                setShowInvestigationSheet(true);
              } else {
                alert('Nenhuma captura disponível para análise');
              }
            }}
          >
            <Brain className="w-3 h-3 mr-2" />
            ANÁLISE SHERLOCK
          </Button>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <Card className="bg-card border-primary/20 cyber-border">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">FILTRAR POR IP</label>
              <input
                type="text"
                placeholder="Ex: 192.168.1.1"
                value={filterIP}
                onChange={(e) => setFilterIP(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-primary/30 rounded text-sm font-mono focus:outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">DATA INÍCIO</label>
              <input
                type="date"
                value={filterDateStart}
                onChange={(e) => setFilterDateStart(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-primary/30 rounded text-sm font-mono focus:outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">DATA FIM</label>
              <input
                type="date"
                value={filterDateEnd}
                onChange={(e) => setFilterDateEnd(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-primary/30 rounded text-sm font-mono focus:outline-none focus:border-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">FILTROS RÁPIDOS</label>
              <div className="flex gap-2">
                <Button
                  variant={filterHasPhotos ? "default" : "outline"}
                  size="sm"
                  className="font-mono text-xs"
                  onClick={() => setFilterHasPhotos(!filterHasPhotos)}
                >
                  <Camera className="w-3 h-3 mr-1" />
                  FOTOS
                </Button>
                <Button
                  variant={filterHasGPS ? "default" : "outline"}
                  size="sm"
                  className="font-mono text-xs"
                  onClick={() => setFilterHasGPS(!filterHasGPS)}
                >
                  <MapPin className="w-3 h-3 mr-1" />
                  GPS
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">AÇÕES</label>
              <Button
                variant="outline"
                size="sm"
                className="w-full font-mono text-xs"
                onClick={() => {
                  setFilterIP("");
                  setFilterDateStart("");
                  setFilterDateEnd("");
                  setFilterHasPhotos(false);
                  setFilterHasGPS(false);
                }}
              >
                LIMPAR FILTROS
              </Button>
            </div>
          </div>
          <div className="mt-4 text-xs font-mono text-muted-foreground">
            Exibindo {filteredCaptures.length} de {captures?.length || 0} capturas
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card border-primary/20 cyber-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
              CAPTURAS TOTAIS
            </CardTitle>
            <Database className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{captures?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              dispositivos rastreados
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-primary/20 cyber-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
              CONTATOS COLETADOS
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {captures?.reduce((acc: number, cap: any) => acc + (cap.contacts?.length || 0), 0) || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              registros de contatos
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-primary/20 cyber-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
              MENSAGENS SMS
            </CardTitle>
            <MessageSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {captures?.reduce((acc: number, cap: any) => acc + (cap.smsMessages?.length || 0), 0) || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              mensagens interceptadas
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-primary/20 cyber-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">
              LOCALIZAÇÕES GPS
            </CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {captures?.filter((cap: any) => cap.latitude && cap.longitude).length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              coordenadas capturadas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content - Tabs */}
      <Tabs defaultValue="captures" className="space-y-4">
        <TabsList className="bg-card border border-primary/20">
          <TabsTrigger value="captures" className="font-mono text-xs">
            <Database className="w-3 h-3 mr-2" />
            CAPTURAS
          </TabsTrigger>
          <TabsTrigger value="contacts" className="font-mono text-xs">
            <Users className="w-3 h-3 mr-2" />
            CONTATOS
          </TabsTrigger>
          <TabsTrigger value="sms" className="font-mono text-xs">
            <MessageSquare className="w-3 h-3 mr-2" />
            SMS
          </TabsTrigger>
          <TabsTrigger value="gps" className="font-mono text-xs">
            <MapPin className="w-3 h-3 mr-2" />
            GPS
          </TabsTrigger>
          <TabsTrigger value="photos" className="font-mono text-xs">
            <Camera className="w-3 h-3 mr-2" />
            FOTOS
          </TabsTrigger>
        </TabsList>

        {/* Capturas Tab */}
        <TabsContent value="captures" className="space-y-4">
          <Card className="bg-card border-primary/20 cyber-border">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-primary font-mono">
                LISTA DE CAPTURAS FORENSES
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredCaptures && filteredCaptures.length > 0 ? (
                <div className="space-y-2">
                  {filteredCaptures.map((capture) => (
                    <div
                      key={capture.id}
                      className="p-4 border border-primary/20 bg-background/50 rounded-sm hover:bg-primary/5 hover:border-primary/40 cursor-pointer transition-all"
                      onClick={() => {
                        setInvestigationCaptureId(capture.id);
                        setShowInvestigationSheet(true);
                      }}
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <div className="font-mono text-sm text-foreground font-bold">
                              ID: #{capture.id}
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {new Date(capture.capturedAt).toLocaleString('pt-BR')}
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">
                              IP: {capture.ipAddress || 'N/A'}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {capture.cameraImage && (
                              <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 border border-primary/30 rounded-sm">
                                <Camera className="w-3 h-3 text-primary" />
                                <span className="text-xs font-mono text-primary">FOTO</span>
                              </div>
                            )}
                            {capture.videoData && (
                              <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 border border-primary/30 rounded-sm">
                                <span className="text-xs">🎥</span>
                                <span className="text-xs font-mono text-primary">VÍDEO</span>
                              </div>
                            )}
                            {capture.latitude && (
                              <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 border border-primary/30 rounded-sm">
                                <MapPin className="w-3 h-3 text-primary" />
                                <span className="text-xs font-mono text-primary">GPS</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Image Gallery */}
                        {capture.cameraImage && (() => {
                          try {
                            const images = JSON.parse(capture.cameraImage);
                            if (Array.isArray(images) && images.length > 0) {
                              return (
                                <div className="pt-2 border-t border-primary/10">
                                  <div className="text-xs font-mono text-muted-foreground mb-2">
                                    <Camera className="w-3 h-3 inline mr-1" />
                                    FOTOS CAPTURADAS ({images.length})
                                  </div>
                                  <ImageGallery images={images} />
                                </div>
                              );
                            }
                          } catch (e) {
                            // Single image (old format)
                            return (
                              <div className="pt-2 border-t border-primary/10">
                                <div className="text-xs font-mono text-muted-foreground mb-2">
                                  <Camera className="w-3 h-3 inline mr-1" />
                                  FOTO CAPTURADA
                                </div>
                                <ImageGallery images={[capture.cameraImage]} />
                              </div>
                            );
                          }
                          return null;
                        })()}
                        
                        {/* Video Thumbnail */}
                        {capture.videoData && (
                          <div className="pt-2 border-t border-primary/10 mt-2">
                            <div className="text-xs font-mono text-muted-foreground mb-2">
                              <Camera className="w-3 h-3 inline mr-1" />
                              VÍDEO CAPTURADO (10 segundos)
                            </div>
                            <VideoThumbnail
                              videoSrc={capture.videoData}
                              onClick={() => {
                                // TODO: Open video player modal
                                window.open(`/videos`, '_blank');
                              }}
                              className="max-w-md"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground font-mono text-sm">
                  Nenhuma captura forense registrada ainda.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contatos Tab */}
        <TabsContent value="contacts" className="space-y-4">
          <Card className="bg-card border-primary/20 cyber-border">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-medium text-primary font-mono">
                  CONTATOS COLETADOS
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-500/50 text-red-500 hover:bg-red-500/10 font-mono text-xs"
                  onClick={handleDeleteAll}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  APAGAR TUDO
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                  {captures?.map((capture: any, index: number) => (
                  capture.contacts && capture.contacts.length > 0 && (
                    <div key={capture.id} className="space-y-2">
                      <div className="text-xs font-mono text-muted-foreground border-b border-primary/20 pb-2 mb-2">
                        <div className="flex justify-between">
                          <span>CAPTURA #{capture.id}</span>
                          <span>{new Date(capture.capturedAt).toLocaleDateString('pt-BR')}</span>
                        </div>
                        {capture.deviceInfo && (
                          <div className="text-[10px] mt-1 opacity-70">
                            {capture.deviceInfo.platform || 'Unknown'} | {capture.deviceInfo.userAgent?.substring(0, 50)}...
                          </div>
                        )}
                      </div>
                      {capture.contacts.map((contact: any, idx: number) => (
                        <div key={idx} className="p-3 border border-primary/10 bg-background/30 rounded-sm">
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-primary" />
                            <div className="flex-1">
                              <div className="font-mono text-sm text-foreground">{contact.name}</div>
                              <div className="font-mono text-xs text-muted-foreground">{contact.phone}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ))}
                {!captures?.some((c: any) => c.contacts && c.contacts.length > 0) && (
                  <div className="text-center py-8 text-muted-foreground font-mono text-sm">
                    Nenhum contato coletado ainda.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMS Tab */}
        <TabsContent value="sms" className="space-y-4">
          <Card className="bg-card border-primary/20 cyber-border">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-medium text-primary font-mono">
                  MENSAGENS SMS INTERCEPTADAS
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-500/50 text-red-500 hover:bg-red-500/10 font-mono text-xs"
                  onClick={handleDeleteAll}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  APAGAR TUDO
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {captures?.map((capture: any) => (
                  capture.smsMessages && capture.smsMessages.length > 0 && (
                    <div key={capture.id} className="space-y-2">
                      <div className="text-xs font-mono text-muted-foreground border-b border-primary/20 pb-2">
                        CAPTURA #{capture.id} ({new Date(capture.capturedAt).toLocaleDateString('pt-BR')})
                      </div>
                      {capture.smsMessages.map((sms: any, idx: number) => (
                        <div key={idx} className="p-3 border border-primary/10 bg-background/30 rounded-sm">
                          <div className="flex items-start gap-2">
                            <MessageSquare className="w-4 h-4 text-primary mt-1" />
                            <div className="flex-1 space-y-1">
                              <div className="font-mono text-xs text-muted-foreground">
                                {sms.sender} → {sms.recipient}
                              </div>
                              <div className="font-mono text-sm text-foreground">{sms.message}</div>
                              <div className="font-mono text-xs text-muted-foreground">
                                {new Date(sms.timestamp).toLocaleString('pt-BR')}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                ))}
                {!captures?.some((c: any) => c.smsMessages && c.smsMessages.length > 0) && (
                  <div className="text-center py-8 text-muted-foreground font-mono text-sm">
                    Nenhuma mensagem SMS interceptada ainda.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GPS Tab */}
        <TabsContent value="gps" className="space-y-4">
          <Card className="bg-card border-primary/20 cyber-border h-[600px] flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-medium text-primary font-mono">
                  MAPA DE LOCALIZAÇÕES GPS
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-500/50 text-red-500 hover:bg-red-500/10 font-mono text-xs"
                  onClick={handleDeleteAll}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  APAGAR TUDO
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 relative">
              <MapView
                className="w-full h-full"
                onMapReady={(map: google.maps.Map) => {
                  // Adicionar marcadores para todas as capturas com GPS
                  const locations = captures?.filter((c: any) => c.latitude && c.longitude) || [];
                  
                  if (locations.length > 0) {
                    const bounds = new google.maps.LatLngBounds();
                    
                    locations.forEach((capture: any) => {
                      const position = {
                        lat: parseFloat(capture.latitude!),
                        lng: parseFloat(capture.longitude!)
                      };
                      
                      new google.maps.Marker({
                        position,
                        map,
                        title: `Captura #${capture.id}`,
                        label: {
                          text: "📍",
                          fontSize: "20px"
                        }
                      });
                      
                      bounds.extend(position);
                    });
                    
                    map.fitBounds(bounds);
                  } else {
                    // Centro padrão: Crateús, CE (UFC)
                    map.setCenter({ lat: -5.1778, lng: -40.6772 });
                    map.setZoom(12);
                  }
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fotos Tab */}
        <TabsContent value="photos" className="space-y-4">
          <Card className="bg-card border-primary/20 cyber-border">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-medium text-primary font-mono">
                  GALERIA DE FOTOS COLETADAS
                </CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-500/50 text-red-500 hover:bg-red-500/10 font-mono text-xs"
                  onClick={handleDeleteAll}
                >
                  <Trash2 className="w-3 h-3 mr-1" />
                  APAGAR TUDO
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {captures?.filter((c: any) => c.cameraImage).map((capture: any) => (
                  <div key={capture.id} className="border border-primary/20 bg-background/50 rounded-sm overflow-hidden">
                    <div className="aspect-video bg-black/40 relative">
                      <img
                        src={capture.cameraImage!}
                        alt="Captura da câmera"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="font-mono text-xs text-muted-foreground">
                        TOKEN: {capture.token}
                      </div>
                      <div className="font-mono text-xs text-muted-foreground">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(capture.capturedAt).toLocaleString('pt-BR')}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs"
                          onClick={() => {
                            const link = document.createElement('a');
                            link.href = capture.cameraImage!;
                            link.download = `capture_${capture.token}.jpg`;
                            link.click();
                          }}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          BAIXAR
                        </Button>
                        {capture.latitude && capture.longitude && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1 border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs"
                            onClick={() => {
                              window.open(
                                `https://www.google.com/maps?q=${capture.latitude},${capture.longitude}`,
                                '_blank'
                              );
                            }}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            MAPA
                          </Button>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs mt-2"
                        onClick={() => handleSherlockAnalysis(capture.id)}
                        disabled={!sherlockOnline}
                      >
                        <Brain className="w-3 h-3 mr-1" />
                        {sherlockOnline ? 'ANÁLISE SHERLOCK' : 'SHERLOCK OFFLINE'}
                      </Button>
                    </div>
                  </div>
                ))}
                {!captures?.some((c: any) => c.cameraImage) && (
                  <div className="col-span-full text-center py-8 text-muted-foreground font-mono text-sm">
                    Nenhuma foto coletada ainda.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Modal de Investigação Sherlock */}
      {investigationCaptureId && (
        <InvestigationSheet
          captureId={investigationCaptureId}
          open={showInvestigationSheet}
          onClose={() => setShowInvestigationSheet(false)}
        />
      )}
      
      {/* Dialog de Análise Sherlock */}
      <SherlockAnalysisDialog
        open={sherlockDialogOpen}
        onOpenChange={setSherlockDialogOpen}
        analysis={sherlockAnalysis}
        loading={sherlockLoading}
        onReanalyze={() => {
          if (sherlockCaptureId) {
            setSherlockDialogOpen(false);
            setTimeout(() => handleSherlockAnalysis(sherlockCaptureId, true), 300);
          }
        }}
        cacheTimestamp={captures?.find((c: any) => c.id === sherlockCaptureId)?.sherlockAnalyzedAt}
      />
      
      {/* Áudio de alerta */}
      <audio ref={audioRef} src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIGWi77eefTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2Yk2CBlou+3nn00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBBChRet+vrqFUUCkaf4PK+bCEFK4HO8tmJNggZaLvt559NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrfr66hVFApGn+DyvmwhBSuBzvLZiTYIGWi77eefTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2Yk2CBlou+3nn00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBBChRet+vrqFUUCkaf4PK+bCEFK4HO8tmJNggZaLvt559NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrfr66hVFApGn+DyvmwhBSuBzvLZiTYIGWi77eefTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQUrgc7y2Yk2CBlou+3nn00QDFCn4/C2YxwGOJLX8sx5LAUkd8fw3ZBBChRet+vrqFUUCkaf4PK+bCEFK4HO8tmJNggZaLvt559NEAxQp+PwtmMcBjiS1/LMeSwFJHfH8N2QQAoUXrfr66hVFApGn+DyvmwhBSuBzvLZiTYIGWi77eefTRAMUKfj8LZjHAY4ktfyzHksBSR3x/DdkEAKFF606+uoVRQKRp/g8r5sIQU=" preload="auto" />
    </div>
  );
}
