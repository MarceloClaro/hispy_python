import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Download, 
  MapPin, 
  Camera, 
  Smartphone,
  Calendar,
  User,
  Phone,
  ExternalLink
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CaptureViewer() {
  const { data: captures, isLoading } = trpc.capture.getCaptures.useQuery({ limit: 100 });

  const downloadImage = (base64Image: string, captureId: number) => {
    try {
      // Create a link element
      const link = document.createElement('a');
      link.href = base64Image;
      link.download = `capture_${captureId}_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Imagem baixada com sucesso!");
    } catch (error) {
      console.error("Erro ao baixar imagem:", error);
      toast.error("Erro ao baixar imagem");
    }
  };

  const downloadAllData = (capture: any) => {
    try {
      const data = {
        id: capture.id,
        timestamp: capture.capturedAt,
        deviceInfo: capture.deviceInfo,
        ipAddress: capture.ipAddress,
        location: {
          latitude: capture.latitude,
          longitude: capture.longitude,
          accuracy: capture.gpsAccuracy,
        },
        contacts: capture.contacts,
        consentGiven: capture.consentGiven,
      };

      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `capture_${capture.id}_data.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success("Dados baixados com sucesso!");
    } catch (error) {
      console.error("Erro ao baixar dados:", error);
      toast.error("Erro ao baixar dados");
    }
  };

  const openInGoogleMaps = (lat: string, lon: string) => {
    const url = `https://www.google.com/maps?q=${lat},${lon}`;
    window.open(url, '_blank');
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-primary glitch" data-text="VISUALIZADOR DE CAPTURAS">
          VISUALIZADOR DE CAPTURAS
        </h1>
        <p className="text-muted-foreground">Carregando capturas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary glitch" data-text="VISUALIZADOR DE CAPTURAS">
          VISUALIZADOR DE CAPTURAS
        </h1>
        <p className="text-muted-foreground mt-2">
          Visualize e baixe todas as capturas forenses recebidas
        </p>
      </div>

      {!captures || captures.length === 0 ? (
        <Card className="border-primary/30">
          <CardContent className="pt-6">
            <p className="text-muted-foreground text-center py-8">
              Nenhuma captura recebida ainda
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {captures.map((capture: any) => (
            <Card key={capture.id} className="border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="text-primary">Captura #{capture.id}</span>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(capture.capturedAt)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Camera Image */}
                {capture.cameraImage && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold flex items-center gap-2">
                        <Camera className="w-4 h-4 text-primary" />
                        Foto da Câmera
                      </h3>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadImage(capture.cameraImage, capture.id)}
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Baixar
                      </Button>
                    </div>
                    <div className="border border-primary/30 rounded overflow-hidden">
                      <img
                        src={capture.cameraImage}
                        alt={`Captura ${capture.id}`}
                        className="w-full h-auto"
                      />
                    </div>
                  </div>
                )}

                {/* Location */}
                {capture.latitude && capture.longitude && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      Localização GPS
                    </h3>
                    <div className="bg-background/50 border border-primary/30 rounded p-3 space-y-1">
                      <p className="text-xs font-mono">
                        Latitude: {capture.latitude}
                      </p>
                      <p className="text-xs font-mono">
                        Longitude: {capture.longitude}
                      </p>
                      {capture.gpsAccuracy && (
                        <p className="text-xs font-mono">
                          Precisão: {capture.gpsAccuracy}m
                        </p>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-2"
                        onClick={() => openInGoogleMaps(capture.latitude, capture.longitude)}
                      >
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Abrir no Google Maps
                      </Button>
                    </div>
                  </div>
                )}

                {/* Device Info */}
                {capture.deviceInfo && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-primary" />
                      Informações do Dispositivo
                    </h3>
                    <div className="bg-background/50 border border-primary/30 rounded p-3 space-y-1">
                      {capture.deviceInfo.platform && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Plataforma:</span>{" "}
                          {capture.deviceInfo.platform}
                        </p>
                      )}
                      {capture.deviceInfo.language && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Idioma:</span>{" "}
                          {capture.deviceInfo.language}
                        </p>
                      )}
                      {capture.deviceInfo.screenResolution && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Resolução:</span>{" "}
                          {capture.deviceInfo.screenResolution}
                        </p>
                      )}
                      {capture.deviceInfo.timezone && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">Timezone:</span>{" "}
                          {capture.deviceInfo.timezone}
                        </p>
                      )}
                      {capture.ipAddress && (
                        <p className="text-xs">
                          <span className="text-muted-foreground">IP:</span>{" "}
                          {capture.ipAddress}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Contacts */}
                {capture.contacts && Array.isArray(capture.contacts) && capture.contacts.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" />
                      Contatos ({capture.contacts.length})
                    </h3>
                    <div className="bg-background/50 border border-primary/30 rounded p-3 max-h-40 overflow-y-auto">
                      {capture.contacts.slice(0, 10).map((contact: any, idx: number) => (
                        <div key={idx} className="text-xs py-1 border-b border-primary/10 last:border-0">
                          <p className="font-semibold">{contact.name || "Sem nome"}</p>
                          {contact.tel && contact.tel.length > 0 && (
                            <p className="text-muted-foreground font-mono">
                              {Array.isArray(contact.tel) ? contact.tel[0] : contact.tel}
                            </p>
                          )}
                        </div>
                      ))}
                      {capture.contacts.length > 10 && (
                        <p className="text-xs text-muted-foreground mt-2 text-center">
                          + {capture.contacts.length - 10} contatos
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Download All Data */}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => downloadAllData(capture)}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Baixar Todos os Dados (JSON)
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
