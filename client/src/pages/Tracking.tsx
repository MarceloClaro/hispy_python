import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Map, Navigation, Target, Signal, Wifi, Smartphone, Loader2, Info } from "lucide-react";
import { MapView } from "@/components/Map";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { notify, educationalTip } from "@/components/Notifications";
import { trpc } from "@/lib/trpc";

export default function Tracking() {
  const [isTracking, setIsTracking] = useState(false);
  const [ipAddress, setIpAddress] = useState("");
  const [targetLocation, setTargetLocation] = useState<{lat: number, lng: number} | null>(null);
  const [targetData, setTargetData] = useState<any | null>(null);
  const createInvestigation = trpc.investigations.create.useMutation();

  const handleTrack = async () => {
    if (!ipAddress) {
      notify("ERRO DE ENTRADA", "Por favor, insira um endereço IP válido (ex: 8.8.8.8).", "error");
      return;
    }

    setIsTracking(true);
    setTargetLocation(null);
    setTargetData(null);

    try {
      // Use ip-api.com (free, no key required, 45 requests/minute)
      const response = await fetch(`https://ip-api.com/json/${ipAddress}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`, {
        method: 'GET',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();

      if (data.status === 'fail') {
        throw new Error(data.message || "IP inválido ou privado");
      }

      setTargetData(data);
      setTargetLocation({ lat: data.lat, lng: data.lon });
      
      // Save to database
      await createInvestigation.mutateAsync({
        type: "ip_tracking",
        target: ipAddress,
        data: data,
      });
      
      notify("SUCESSO", "Localização do alvo adquirida com sucesso!", "success");
      educationalTip("GEO-IP", "A localização baseada em IP é aproximada (nível de cidade/ISP) e não exata como GPS.");
    } catch (error) {
      notify("FALHA NO RASTREAMENTO", "Não foi possível localizar este IP. Verifique se é um endereço válido.", "error");
      console.error(error);
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="RASTREAMENTO GEOGRÁFICO">RASTREAMENTO GEOGRÁFICO</h1>
          <p className="text-muted-foreground font-mono text-sm">LOCALIZAÇÃO DE DISPOSITIVO EM TEMPO REAL // TRIANGULAÇÃO IP</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-sm">
            <Signal className="w-3 h-3 text-primary animate-pulse" />
            <span className="text-xs font-bold text-primary font-mono">GPS: ATIVO</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-sm">
            <Wifi className="w-3 h-3 text-primary" />
            <span className="text-xs font-bold text-primary font-mono">WIFI: ESCANEANDO</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
        {/* Control Panel */}
        <Card className="col-span-1 bg-card border-primary/20 cyber-border flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
                <Target className="w-4 h-4" />
                AQUISIÇÃO DE ALVO
              </CardTitle>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground hover:text-primary cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="bg-card border border-primary text-foreground font-mono text-xs max-w-[200px]">
                  <p>Insira um endereço IP público (IPv4) para rastrear sua localização aproximada, provedor de internet e cidade.</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">IDENTIFICADOR DO ALVO (IP)</label>
              <div className="flex gap-2">
                <Input 
                  placeholder="Ex: 8.8.8.8" 
                  className="bg-background/50 border-primary/20 focus:border-primary font-mono text-sm"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground">MÉTODO DE RASTREAMENTO</label>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs justify-start" disabled>
                  <Smartphone className="w-3 h-3 mr-2" /> GSM (PRO)
                </Button>
                <Button variant="outline" className="border-primary/50 text-primary bg-primary/10 font-mono text-xs justify-start">
                  <Wifi className="w-3 h-3 mr-2" /> IP/WIFI
                </Button>
              </div>
            </div>

            <Button 
              onClick={handleTrack} 
              disabled={isTracking}
              className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90 font-mono font-bold py-6"
            >
              {isTracking ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  TRIANGULANDO SINAL...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4" />
                  INICIAR RASTREAMENTO
                </div>
              )}
            </Button>

            {targetData && (
              <div className="p-4 border border-primary/30 bg-primary/5 rounded-sm space-y-2 animate-in fade-in zoom-in duration-300">
                <div className="text-xs font-mono text-primary font-bold mb-2">ALVO LOCALIZADO</div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <span className="text-muted-foreground">CIDADE:</span>
                  <span className="text-foreground">{targetData.city}</span>
                  <span className="text-muted-foreground">PAÍS:</span>
                  <span className="text-foreground">{targetData.country}</span>
                  <span className="text-muted-foreground">ISP:</span>
                  <span className="text-foreground truncate col-span-2">{targetData.org}</span>
                  <span className="text-muted-foreground">LAT:</span>
                  <span className="text-primary">{targetData.lat}</span>
                  <span className="text-muted-foreground">LON:</span>
                  <span className="text-primary">{targetData.lon}</span>
                </div>
              </div>
            )}
            
            <div className="flex-1 bg-black/40 border border-primary/10 p-2 font-mono text-[10px] text-primary/70 overflow-hidden relative min-h-[100px]">
              <div className="absolute inset-0 p-2 space-y-1 overflow-y-auto">
                <div>&gt; Inicializando geo-serviços...</div>
                <div>&gt; Conectando à rede de satélites...</div>
                <div>&gt; Handshake estabelecido [SAT-04]</div>
                <div>&gt; Aguardando entrada...</div>
                {isTracking && (
                  <>
                    <div className="text-yellow-500">&gt; Escaneando frequências...</div>
                    <div className="text-yellow-500">&gt; Sinal detectado (-84dBm)</div>
                    <div className="text-yellow-500">&gt; Triangulando...</div>
                  </>
                )}
                {targetLocation && (
                  <div className="text-green-500">&gt; ALVO ADQUIRIDO COM SUCESSO</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map View */}
        <Card className="col-span-1 lg:col-span-3 bg-card border-primary/20 cyber-border flex flex-col overflow-hidden relative">
          <div className="absolute top-4 right-4 z-10 bg-background/80 backdrop-blur border border-primary/30 p-2 rounded-sm">
            <div className="flex items-center gap-2 text-xs font-mono text-primary">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              FEED DE SATÉLITE AO VIVO
            </div>
          </div>
          
          <div className="flex-1 bg-muted/10 relative">
            <MapView 
              className="w-full h-full"
              onMapReady={(map: google.maps.Map) => {
                if (targetLocation) {
                  map.setCenter(targetLocation);
                  map.setZoom(13);
                  new google.maps.Marker({
                    position: targetLocation,
                    map: map,
                    title: "Localização do Alvo",
                    animation: google.maps.Animation.DROP
                  });
                }
              }}
            />
            
            {/* Overlay Grid */}
            <div className="absolute inset-0 pointer-events-none opacity-20" 
                 style={{ 
                   backgroundImage: 'linear-gradient(rgba(0, 255, 65, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 65, 0.1) 1px, transparent 1px)',
                   backgroundSize: '40px 40px'
                 }} 
            />
            
            {/* Crosshair */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-8 h-8 border border-primary/50 rounded-full flex items-center justify-center">
                <div className="w-1 h-1 bg-primary rounded-full" />
              </div>
              <div className="absolute w-full h-[1px] bg-primary/20" />
              <div className="absolute h-full w-[1px] bg-primary/20" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
