import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Camera, MapPin, Smartphone, Network, Shield, AlertTriangle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export function ForensicEducation() {
  return (
    <Card className="bg-card border-blue-500/30 cyber-border">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-blue-500 font-mono flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          GUIA EDUCATIVO - TÉCNICAS FORENSES
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="space-y-2">
          <AccordionItem value="camera" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4" />
                Captura de Câmera Frontal
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">O que é:</strong> Técnica que utiliza a API getUserMedia() do navegador para acessar a câmera frontal/webcam do dispositivo.</p>
              <p><strong className="text-primary">Como funciona:</strong> O navegador solicita permissão explícita do usuário. Após autorização, captura um frame único da transmissão de vídeo.</p>
              <p><strong className="text-primary">Aplicações forenses:</strong> Identificação visual do operador, verificação de identidade, análise de ambiente físico.</p>
              <p><strong className="text-destructive">Contramedidas:</strong> Negar permissão de câmera, usar adesivos físicos, desabilitar câmera no BIOS.</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="gps" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Geolocalização GPS
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">O que é:</strong> Coleta de coordenadas geográficas (latitude/longitude) usando GPS, Wi-Fi e torres de celular.</p>
              <p><strong className="text-primary">Como funciona:</strong> API de Geolocalização do navegador acessa sensores do dispositivo. Precisão varia de 5m (GPS) a 100m+ (Wi-Fi/IP).</p>
              <p><strong className="text-primary">Aplicações forenses:</strong> Rastreamento de localização física, análise de padrões de movimento, verificação de álibi.</p>
              <p><strong className="text-destructive">Contramedidas:</strong> Desativar GPS, usar VPN, modo avião, falsificação de localização (root/jailbreak).</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="metadata" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Metadados do Dispositivo
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">O que é:</strong> Informações técnicas sobre o dispositivo e navegador (User-Agent, plataforma, resolução, idioma).</p>
              <p><strong className="text-primary">Como funciona:</strong> JavaScript acessa propriedades do objeto navigator e window. Dados são enviados automaticamente em requisições HTTP.</p>
              <p><strong className="text-primary">Aplicações forenses:</strong> Fingerprinting de dispositivo, identificação de sistema operacional, detecção de emuladores.</p>
              <p><strong className="text-destructive">Contramedidas:</strong> User-Agent spoofing, navegadores focados em privacidade (Tor, Brave), extensões anti-fingerprinting.</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="ip" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <Network className="w-4 h-4" />
                Rastreamento de IP
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">O que é:</strong> Coleta do endereço IP público usado para acessar a internet.</p>
              <p><strong className="text-primary">Como funciona:</strong> Requisição a serviços externos (ipify, ipapi) que retornam o IP visível na internet. Geolocalização aproximada via bancos de dados de ISPs.</p>
              <p><strong className="text-primary">Aplicações forenses:</strong> Identificação de provedor de internet, localização aproximada (cidade/região), análise de rede.</p>
              <p><strong className="text-destructive">Contramedidas:</strong> VPN, Tor, proxies, redes públicas, tethering móvel.</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="consent" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Consentimento Informado
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">O que é:</strong> Autorização explícita e documentada do sujeito antes da coleta de dados pessoais.</p>
              <p><strong className="text-primary">Requisitos legais:</strong> LGPD (Brasil), GDPR (Europa) exigem consentimento claro, específico e revogável para coleta de dados sensíveis.</p>
              <p><strong className="text-primary">Boas práticas:</strong> Linguagem clara, explicação de finalidade, opção de recusa, registro com timestamp, possibilidade de revogação.</p>
              <p><strong className="text-destructive">Consequências:</strong> Coleta sem consentimento pode resultar em multas (até 2% do faturamento) e processos criminais.</p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="ethics" className="border border-primary/20 rounded px-3">
            <AccordionTrigger className="text-sm font-mono text-primary hover:no-underline">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Ética e Responsabilidade
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-muted-foreground space-y-2 pt-2">
              <p><strong className="text-primary">Uso acadêmico:</strong> Ferramentas forenses devem ser usadas exclusivamente para pesquisa, educação e investigações autorizadas.</p>
              <p><strong className="text-primary">Limites legais:</strong> Invasão de privacidade (Art. 154-A CP), interceptação de comunicações (Lei 9.296/96), acesso não autorizado são crimes.</p>
              <p><strong className="text-primary">Responsabilidade:</strong> Pesquisadores devem seguir protocolos éticos, obter aprovação de comitês de ética, proteger dados coletados.</p>
              <p><strong className="text-destructive">Advertência:</strong> Uso indevido pode resultar em expulsão acadêmica, processos civis e criminais, e danos irreparáveis à carreira.</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded">
          <p className="text-xs text-yellow-500 font-mono">
            <strong>📚 NOTA ACADÊMICA:</strong> Este módulo é destinado exclusivamente para fins educacionais sob supervisão do Prof. Marcelo Claro (UFC Crateús). 
            Uso restrito a dispositivos laboratoriais com consentimento documentado.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
