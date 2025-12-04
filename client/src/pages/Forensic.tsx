import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, MapPin, Smartphone, Mail, Shield, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { notify } from "@/components/Notifications";
import { ForensicEducation } from "@/components/ForensicEducation";

interface ForensicData {
  timestamp: string;
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
  timezone: string;
  location?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  cameraImage?: string;
  ipAddress?: string;
  consentGiven: boolean;
}

export default function Forensic() {
  const [consentGiven, setConsentGiven] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureComplete, setCaptureComplete] = useState(false);
  const [forensicData, setForensicData] = useState<ForensicData | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const createInvestigation = trpc.investigations.create.useMutation();
  const sendReport = trpc.forensic.sendReport.useMutation();

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const collectDeviceMetadata = (): Partial<ForensicData> => {
    return {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      consentGiven: true,
    };
  };

  const captureLocation = (): Promise<ForensicData['location']> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocalização não suportada"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const captureCamera = async (): Promise<string> => {
    try {
      // Request front camera (user-facing)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      setCameraStream(stream);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        // Wait a bit for camera to adjust
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Capture frame
        if (canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            const imageData = canvas.toDataURL('image/jpeg', 0.8);
            
            // Stop camera stream
            stream.getTracks().forEach(track => track.stop());
            setCameraStream(null);
            
            return imageData;
          }
        }
      }

      throw new Error("Falha ao capturar imagem");
    } catch (error) {
      console.error("Erro ao acessar câmera:", error);
      throw error;
    }
  };

  const getIPAddress = async (): Promise<string> => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch (error) {
      console.error("Erro ao obter IP:", error);
      return "Não disponível";
    }
  };

  const sendForensicReport = async (data: ForensicData) => {
    try {
      // Save to database
      await createInvestigation.mutateAsync({
        type: "osint",
        target: "Captura Forense Acadêmica",
        data: data,
      });

      // Send email report
      notify("ENVIANDO RELATÓRIO", "Processando envio de e-mail...", "info");
      const emailResult = await sendReport.mutateAsync({
        forensicData: data,
        recipientEmail: "marceloclaro@gmail.com",
      });

      if (emailResult.success) {
        notify("RELATÓRIO ENVIADO", `E-mail enviado com sucesso via ${emailResult.method}!`, "success");
      } else {
        notify("FALHA NO ENVIO", emailResult.error || "Não foi possível enviar o e-mail.", "warning");
      }
    } catch (error) {
      console.error("Erro ao enviar relatório:", error);
      notify("ERRO NO ENVIO", "Falha ao processar relatório forense.", "error");
    }
  };

  const handleForensicCapture = async () => {
    if (!consentGiven) {
      notify("CONSENTIMENTO NECESSÁRIO", "Você deve aceitar os termos antes de prosseguir.", "warning");
      return;
    }

    setIsCapturing(true);
    setForensicData(null);

    try {
      // Step 1: Collect device metadata
      const metadata = collectDeviceMetadata();
      notify("COLETANDO DADOS", "Iniciando coleta de metadados do dispositivo...", "info");

      // Step 2: Get IP address
      const ipAddress = await getIPAddress();

      // Step 3: Capture location
      let location;
      try {
        location = await captureLocation();
        notify("GPS ADQUIRIDO", "Localização GPS capturada com sucesso!", "success");
      } catch (error) {
        notify("GPS FALHOU", "Não foi possível obter localização GPS. Continuando...", "warning");
      }

      // Step 4: Capture camera
      let cameraImage;
      try {
        notify("ATIVANDO CÂMERA", "Solicitando acesso à câmera frontal...", "info");
        cameraImage = await captureCamera();
        notify("FOTO CAPTURADA", "Imagem da câmera frontal obtida!", "success");
      } catch (error) {
        notify("CÂMERA FALHOU", "Não foi possível acessar a câmera. Continuando...", "warning");
      }

      // Compile all data
      const completeData: ForensicData = {
        ...metadata,
        location,
        cameraImage,
        ipAddress,
      } as ForensicData;

      setForensicData(completeData);
      
      // Send report
      await sendForensicReport(completeData);
      
      setCaptureComplete(true);
    } catch (error) {
      console.error("Erro na captura forense:", error);
      notify("ERRO CRÍTICO", "Falha na coleta de dados forenses.", "error");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="CAPTURA FORENSE">
          CAPTURA FORENSE
        </h1>
        <p className="text-muted-foreground font-mono text-sm">
          MÓDULO ACADÊMICO // UFC CRATEÚS // PROF. MARCELO CLARO
        </p>
      </div>

      {/* Educational Warning */}
      <Card className="bg-yellow-500/10 border-yellow-500/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-1" />
            <div className="space-y-2">
              <h3 className="font-bold text-yellow-500 font-mono text-sm">AVISO ACADÊMICO</h3>
              <p className="text-sm text-muted-foreground">
                Este módulo é destinado exclusivamente para fins educacionais e de pesquisa em segurança forense digital.
                Uso restrito a dispositivos laboratoriais da UFC Crateús sob supervisão do Prof. Marcelo Claro.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Consent Form */}
      {!captureComplete && (
        <Card className="bg-card border-primary/20 cyber-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              TERMO DE CONSENTIMENTO INFORMADO
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Ao clicar em "AUTORIZO", você consente explicitamente com a coleta dos seguintes dados:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>📸 Captura de imagem da câmera frontal/webcam</li>
                <li>📍 Localização GPS em tempo real (latitude/longitude)</li>
                <li>📱 Metadados do dispositivo (navegador, sistema operacional, resolução)</li>
                <li>🌐 Endereço IP público</li>
                <li>📧 Envio de relatório para marceloclaro@gmail.com</li>
              </ul>
              <p className="text-primary font-semibold mt-4">
                Finalidade: Pesquisa acadêmica em segurança forense digital (UFC Crateús)
              </p>
            </div>

            <div className="flex items-center space-x-2 pt-4 border-t border-primary/20">
              <Checkbox 
                id="consent" 
                checked={consentGiven}
                onCheckedChange={(checked) => setConsentGiven(checked as boolean)}
              />
              <label
                htmlFor="consent"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Li e concordo com a coleta de dados para fins acadêmicos
              </label>
            </div>

            <Button
              onClick={handleForensicCapture}
              disabled={!consentGiven || isCapturing}
              className="w-full bg-primary hover:bg-primary/80 text-primary-foreground font-mono"
            >
              {isCapturing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  COLETANDO DADOS...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  AUTORIZO E INICIO CAPTURA FORENSE
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Capture Results */}
      {captureComplete && forensicData && (
        <Card className="bg-card border-green-500/30 cyber-border">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-green-500 font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              CAPTURA FORENSE CONCLUÍDA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Device Info */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs text-primary">METADADOS DO DISPOSITIVO</h4>
                <div className="bg-black/40 p-3 rounded border border-primary/10 space-y-1 text-xs font-mono">
                  <p><span className="text-primary">Timestamp:</span> {forensicData.timestamp}</p>
                  <p><span className="text-primary">IP:</span> {forensicData.ipAddress}</p>
                  <p><span className="text-primary">Plataforma:</span> {forensicData.platform}</p>
                  <p><span className="text-primary">Resolução:</span> {forensicData.screenResolution}</p>
                  <p><span className="text-primary">Timezone:</span> {forensicData.timezone}</p>
                </div>
              </div>

              {/* Location */}
              {forensicData.location && (
                <div className="space-y-2">
                  <h4 className="font-mono text-xs text-primary">GEOLOCALIZAÇÃO GPS</h4>
                  <div className="bg-black/40 p-3 rounded border border-primary/10 space-y-1 text-xs font-mono">
                    <p><span className="text-primary">Latitude:</span> {forensicData.location.latitude.toFixed(6)}</p>
                    <p><span className="text-primary">Longitude:</span> {forensicData.location.longitude.toFixed(6)}</p>
                    <p><span className="text-primary">Precisão:</span> {forensicData.location.accuracy.toFixed(2)}m</p>
                  </div>
                </div>
              )}
            </div>

            {/* Camera Image */}
            {forensicData.cameraImage && (
              <div className="space-y-2">
                <h4 className="font-mono text-xs text-primary">CAPTURA DE CÂMERA FRONTAL</h4>
                <img 
                  src={forensicData.cameraImage} 
                  alt="Captura forense" 
                  className="w-full max-w-md mx-auto border border-primary/30 rounded"
                />
              </div>
            )}

            <div className="flex items-center gap-2 text-sm text-green-500 font-mono pt-4 border-t border-primary/20">
              <Mail className="w-4 h-4" />
              Relatório enviado para marceloclaro@gmail.com
            </div>

            <Button
              onClick={() => {
                setConsentGiven(false);
                setCaptureComplete(false);
                setForensicData(null);
              }}
              variant="outline"
              className="w-full border-primary/30 hover:bg-primary/10 font-mono"
            >
              NOVA CAPTURA
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Educational Component */}
      <ForensicEducation />

      {/* Hidden video and canvas for camera capture */}
      <div className="hidden">
        <video ref={videoRef} />
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
