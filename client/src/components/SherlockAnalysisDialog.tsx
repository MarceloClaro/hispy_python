import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Brain, MapPin, Image, Users, Smartphone, Globe, Loader2 } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface SherlockAnalysis {
  total_agents: number;
  generation: number;
  average_confidence: number;
  insights: string[];
  detailed_results: Array<{
    agent: string;
    insights: string[];
    confidence: number;
  }>;
}

interface SherlockAnalysisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: SherlockAnalysis | null;
  loading: boolean;
  onReanalyze?: () => void;
  cacheTimestamp?: Date | null;
}

export function SherlockAnalysisDialog({
  open,
  onOpenChange,
  analysis,
  loading,
  onReanalyze,
  cacheTimestamp
}: SherlockAnalysisDialogProps) {
  
  // Categorizar insights
  const categorizeInsights = (insights: string[]) => {
    const categories = {
      ip: [] as string[],
      gps: [] as string[],
      images: [] as string[],
      contacts: [] as string[],
      device: [] as string[]
    };
    
    insights.forEach(insight => {
      if (insight.includes('IP:') || insight.includes('ISP:') || insight.includes('País:') || insight.includes('Cidade:') || insight.includes('Organização:')) {
        categories.ip.push(insight);
      } else if (insight.includes('Latitude:') || insight.includes('Longitude:') || insight.includes('Endereço:') || insight.includes('GPS:') || insight.includes('Precisão')) {
        categories.gps.push(insight);
      } else if (insight.includes('IMAGEM') || insight.includes('imagens') || insight.includes('🖼️')) {
        categories.images.push(insight);
      } else if (insight.includes('Contatos:') || insight.includes('Telefone:') || insight.includes('DDD') || insight.includes('Nomes:')) {
        categories.contacts.push(insight);
      } else if (insight.includes('DISPOSITIVO') || insight.includes('User Agent') || insight.includes('Sistema:') || insight.includes('Navegador:')) {
        categories.device.push(insight);
      }
    });
    
    return categories;
  };
  
  const categories = analysis ? categorizeInsights(analysis.insights) : null;
  
  // Calcular confiança por categoria
  const getCategoryConfidence = (categoryKey: string) => {
    if (!analysis) return 0;
    
    const categoryAgents = analysis.detailed_results.filter(result => {
      if (categoryKey === 'ip') return result.agent.includes('IP') || result.agent.includes('Rede') || result.agent.includes('Proxy');
      if (categoryKey === 'gps') return result.agent.includes('Geolocalização') || result.agent.includes('Mapas') || result.agent.includes('Rotas');
      if (categoryKey === 'images') return result.agent.includes('Imagens') || result.agent.includes('Visão') || result.agent.includes('Visual');
      if (categoryKey === 'contacts') return result.agent.includes('Contatos') || result.agent.includes('Sociais') || result.agent.includes('Relacionamentos');
      if (categoryKey === 'device') return result.agent.includes('Dispositivos') || result.agent.includes('Fingerprinting') || result.agent.includes('Hardware');
      return false;
    });
    
    if (categoryAgents.length === 0) return 0;
    
    const avgConfidence = categoryAgents.reduce((sum, agent) => sum + agent.confidence, 0) / categoryAgents.length;
    return avgConfidence;
  };
  
  const CategorySection = ({ 
    title, 
    icon: Icon, 
    insights, 
    categoryKey 
  }: { 
    title: string; 
    icon: any; 
    insights: string[]; 
    categoryKey: string;
  }) => {
    if (insights.length === 0) return null;
    
    const confidence = getCategoryConfidence(categoryKey);
    
    // Remover duplicatas
    const uniqueInsights = Array.from(new Set(insights));
    
    return (
      <div className="border border-primary/20 rounded-lg p-4 bg-background/50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Icon className="w-5 h-5 text-primary" />
            <h3 className="font-mono text-sm font-semibold text-primary">{title}</h3>
          </div>
          <Badge variant="outline" className="bg-primary/10 border-primary/30">
            {(confidence * 100).toFixed(0)}% confiança
          </Badge>
        </div>
        <div className="space-y-1.5">
          {uniqueInsights.map((insight, idx) => (
            <p key={idx} className="text-sm text-muted-foreground font-mono pl-2 border-l-2 border-primary/30">
              {insight}
            </p>
          ))}
        </div>
      </div>
    );
  };
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <VisuallyHidden>
          <DialogTitle>Análise Sherlock</DialogTitle>
        </VisuallyHidden>
        
        <DialogHeader className="p-6 pb-4 border-b border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-mono text-primary">ANÁLISE SHERLOCK</h2>
                <p className="text-sm text-muted-foreground font-mono">
                  Sistema de Investigação Forense Digital
                </p>
                {cacheTimestamp && (
                  <p className="text-xs text-muted-foreground font-mono mt-1">
                    📦 Cache: {new Date(cacheTimestamp).toLocaleString('pt-BR')}
                  </p>
                )}
              </div>
            </div>
            {onReanalyze && !loading && (
              <button
                onClick={onReanalyze}
                className="px-4 py-2 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-lg text-sm font-mono text-primary transition-colors"
              >
                🔄 REANALISAR
              </button>
            )}
          </div>
        </DialogHeader>
        
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 gap-4">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-sm text-muted-foreground font-mono">
              🔍 15 agentes Sherlock analisando captura...
            </p>
          </div>
        ) : analysis ? (
          <ScrollArea className="h-[calc(90vh-140px)]">
            <div className="p-6 space-y-6">
              {/* Resumo */}
              <div className="grid grid-cols-3 gap-4">
                <div className="border border-primary/20 rounded-lg p-4 bg-primary/5">
                  <p className="text-xs text-muted-foreground font-mono mb-1">AGENTES ATIVOS</p>
                  <p className="text-2xl font-bold font-mono text-primary">{analysis.total_agents}</p>
                </div>
                <div className="border border-primary/20 rounded-lg p-4 bg-primary/5">
                  <p className="text-xs text-muted-foreground font-mono mb-1">CONFIANÇA MÉDIA</p>
                  <p className="text-2xl font-bold font-mono text-primary">
                    {(analysis.average_confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="border border-primary/20 rounded-lg p-4 bg-primary/5">
                  <p className="text-xs text-muted-foreground font-mono mb-1">INSIGHTS GERADOS</p>
                  <p className="text-2xl font-bold font-mono text-primary">{analysis.insights.length}</p>
                </div>
              </div>
              
              {/* Categorias */}
              {categories && (
                <div className="space-y-4">
                  <CategorySection
                    title="RASTREAMENTO DE IP"
                    icon={Globe}
                    insights={categories.ip}
                    categoryKey="ip"
                  />
                  
                  <CategorySection
                    title="ANÁLISE DE GEOLOCALIZAÇÃO"
                    icon={MapPin}
                    insights={categories.gps}
                    categoryKey="gps"
                  />
                  
                  <CategorySection
                    title="ANÁLISE DE IMAGENS"
                    icon={Image}
                    insights={categories.images}
                    categoryKey="images"
                  />
                  
                  <CategorySection
                    title="PERFILAMENTO DE CONTATOS"
                    icon={Users}
                    insights={categories.contacts}
                    categoryKey="contacts"
                  />
                  
                  <CategorySection
                    title="FINGERPRINT DO DISPOSITIVO"
                    icon={Smartphone}
                    insights={categories.device}
                    categoryKey="device"
                  />
                </div>
              )}
            </div>
          </ScrollArea>
        ) : (
          <div className="flex items-center justify-center p-12">
            <p className="text-sm text-muted-foreground font-mono">
              Nenhuma análise disponível
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
