import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, Volume2, MapPin, Camera, Phone, Mail, 
  Clock, Shield, TrendingUp, Target, Sparkles
} from "lucide-react";
import { trpc } from "@/lib/trpc";

interface InvestigationSheetProps {
  captureId: number;
  open: boolean;
  onClose: () => void;
}

export function InvestigationSheet({ captureId, open, onClose }: InvestigationSheetProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sherlockEnhanced, setSherlockEnhanced] = useState<any>(null);
  const [loadingSherlock, setLoadingSherlock] = useState(false);
  
  // Buscar análise Sherlock (antiga)
  const { data: analysis, isPending, mutate: analyze } = trpc.sherlock.analyze.useMutation();
  
  // Buscar investigação OSINT
  const { data: osintResults, isPending: isOSINTPending, mutate: investigateOSINT } = trpc.osint.investigate.useMutation();
  
  // Buscar captura original
  const { data: captures } = trpc.capture.getAllCaptures.useQuery({ limit: 100 });
  const capture = captures?.find((c: any) => c.id === captureId);
  
  // Executar análise quando abrir modal
  useEffect(() => {
    if (!open || !captureId) {
      // Limpar estado quando fechar
      setSherlockEnhanced(null);
      return;
    }
    
    // Executar análises
    analyze({ captureId });
    investigateOSINT({ captureId });
    
    // Buscar análise Sherlock Enhanced (15 agentes)
    const fetchSherlock = async () => {
      if (!capture) return;
      
      try {
        setLoadingSherlock(true);
        const response = await fetch('http://localhost:5001/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ capture })
        });
        
        if (response.ok) {
          const result = await response.json();
          setSherlockEnhanced(result);
        }
      } catch (error) {
        console.error('Erro ao buscar Sherlock Enhanced:', error);
      } finally {
        setLoadingSherlock(false);
      }
    };
    
    if (capture) {
      fetchSherlock();
    }
  }, [open, captureId]); // Removido 'capture' das dependências
  
  const handleVocalize = () => {
    if (!analysis?.sherlock_analysis) return;
    
    setIsSpeaking(true);
    
    // Usar Web Speech API
    const utterance = new SpeechSynthesisUtterance(analysis.sherlock_analysis);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    window.speechSynthesis.speak(utterance);
  };
  
  const stopVocalize = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-background border-primary/30">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary font-mono flex items-center gap-2">
            <Brain className="w-6 h-6" />
            FICHA DE INVESTIGAÇÃO SHERLOCK
          </DialogTitle>
        </DialogHeader>
        
        {isPending ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-primary font-mono animate-pulse">
              🔍 ANALISANDO DADOS... DEDUZINDO PADRÕES...
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header com dados da captura */}
            <Card className="bg-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-sm font-mono text-muted-foreground flex items-center justify-between">
                  <span>DADOS DA CAPTURA #{capture?.id}</span>
                  <Button
                    size="sm"
                    variant={isSpeaking ? "destructive" : "default"}
                    onClick={isSpeaking ? stopVocalize : handleVocalize}
                    className="font-mono text-xs"
                  >
                    <Volume2 className="w-3 h-3 mr-2" />
                    {isSpeaking ? 'PARAR NARRAÇÃO' : 'VOCALIZAR ANÁLISE'}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground font-mono">DATA/HORA</div>
                  <div className="text-sm font-bold font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {capture?.capturedAt ? new Date(capture.capturedAt).toLocaleString('pt-BR') : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono">ENDEREÇO IP</div>
                  <div className="text-sm font-bold font-mono">{capture?.ipAddress || 'N/A'}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono">LOCALIZAÇÃO</div>
                  <div className="text-sm font-bold font-mono flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {capture?.latitude && capture?.longitude 
                      ? `${Number(capture.latitude).toFixed(4)}, ${Number(capture.longitude).toFixed(4)}`
                      : 'N/A'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground font-mono">EVIDÊNCIAS</div>
                  <div className="flex gap-1 mt-1">
                    {capture?.cameraImage && (
                      <Badge variant="outline" className="text-xs">
                        <Camera className="w-3 h-3 mr-1" />
                        FOTO
                      </Badge>
                    )}
                    {capture?.latitude && (
                      <Badge variant="outline" className="text-xs">
                        <MapPin className="w-3 h-3 mr-1" />
                        GPS
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Análise Sherlock */}
            {analysis?.sherlock_analysis && (
              <Card className="bg-card border-primary/30">
                <CardHeader>
                  <CardTitle className="text-lg font-mono text-primary flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    ANÁLISE DEDUTIVA SHERLOCK
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none text-foreground font-mono text-sm whitespace-pre-wrap">
                    {analysis.sherlock_analysis}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* DOSSIÊ DOS 15 AGENTES SHERLOCK ENHANCED */}
            {sherlockEnhanced && (
              <Card className="bg-card border-primary/30">
                <CardHeader>
                  <CardTitle className="text-lg font-mono text-primary flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    DOSSIÊ DE INVESTIGAÇÃO - 15 AGENTES SHERLOCK
                  </CardTitle>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="outline" className="bg-primary/10 border-primary/30">
                      {sherlockEnhanced.total_agents} AGENTES ATIVOS
                    </Badge>
                    <Badge variant="outline" className="bg-primary/10 border-primary/30">
                      {(sherlockEnhanced.average_confidence * 100).toFixed(0)}% CONFIANÇA
                    </Badge>
                    <Badge variant="outline" className="bg-primary/10 border-primary/30">
                      {sherlockEnhanced.insights?.length || 0} INSIGHTS
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Lista de Insights */}
                  {sherlockEnhanced.insights && sherlockEnhanced.insights.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-3 uppercase">🔍 Descobertas dos Agentes</div>
                      <div className="space-y-2">
                        {sherlockEnhanced.insights.map((insight: string, idx: number) => (
                          <div key={idx} className="text-sm font-mono pl-3 border-l-2 border-primary/30 text-muted-foreground">
                            {insight}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Resultados Detalhados por Agente */}
                  {sherlockEnhanced.detailed_results && sherlockEnhanced.detailed_results.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-3 uppercase">🤖 Análise por Agente Especializado</div>
                      <div className="grid gap-3">
                        {sherlockEnhanced.detailed_results.map((result: any, idx: number) => (
                          <Card key={idx} className="bg-background/50 border-primary/20">
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between mb-2">
                                <div className="text-xs font-mono font-semibold text-primary">
                                  {result.agent}
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {(result.confidence * 100).toFixed(0)}%
                                </Badge>
                              </div>
                              {result.insights && result.insights.length > 0 && (
                                <ul className="list-disc list-inside space-y-1 text-xs font-mono text-muted-foreground">
                                  {result.insights.map((insight: string, i: number) => (
                                    <li key={i}>{insight}</li>
                                  ))}
                                </ul>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
            
            {loadingSherlock && (
              <Card className="bg-card border-primary/30">
                <CardContent className="p-6 text-center">
                  <div className="text-sm font-mono text-muted-foreground">
                    🔍 15 agentes Sherlock analisando captura...
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Investigação do Agente */}
            {analysis?.agent_investigation && (
              <Card className="bg-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg font-mono text-primary flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    INVESTIGAÇÃO DO AGENTE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="text-xs text-muted-foreground font-mono mb-2">AGENTE</div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{analysis.agent_investigation.agent_id}</Badge>
                      <Badge>{analysis.agent_investigation.specialization}</Badge>
                      <div className="text-xs text-muted-foreground font-mono">
                        Confiança: {typeof analysis.agent_investigation.confidence === 'number' ? (analysis.agent_investigation.confidence * 100).toFixed(1) : '0'}%
                      </div>
                    </div>
                  </div>
                  
                  {analysis.agent_investigation.insights?.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-2">INSIGHTS</div>
                      <ul className="list-disc list-inside space-y-1 text-sm font-mono">
                        {analysis.agent_investigation.insights.map((insight: string, i: number) => (
                          <li key={i}>{insight}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysis.agent_investigation.correlations?.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-2">CORRELAÇÕES</div>
                      <ul className="list-disc list-inside space-y-1 text-sm font-mono">
                        {analysis.agent_investigation.correlations.map((corr: string, i: number) => (
                          <li key={i}>{corr}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysis.agent_investigation.predictions?.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-2">PREDIÇÕES</div>
                      <ul className="list-disc list-inside space-y-1 text-sm font-mono">
                        {analysis.agent_investigation.predictions.map((pred: string, i: number) => (
                          <li key={i}>{pred}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Melhor Agente */}
            {analysis?.best_agent && (
              <Card className="bg-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    MELHOR AGENTE EVOLUTIVO
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">ID</div>
                      <div className="text-sm font-bold font-mono">{analysis.best_agent.id}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">FITNESS</div>
                      <div className="text-sm font-bold font-mono">{typeof analysis.best_agent.fitness === 'number' ? (analysis.best_agent.fitness * 100).toFixed(1) : '0'}%</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">ESPECIALIZAÇÃO</div>
                      <Badge>{analysis.best_agent.specialization}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Resultados OSINT */}
            {osintResults?.osint_results && (
              <Card className="bg-card border-primary/30">
                <CardHeader>
                  <CardTitle className="text-lg font-mono text-primary flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    INVESTIGAÇÃO OSINT
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">TOTAL DE ACHADOS</div>
                      <div className="text-2xl font-bold font-mono text-primary">
                        {osintResults.osint_results.total_findings}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">NÍVEL DE RISCO</div>
                      <Badge variant={osintResults.osint_results.correlation.risk_assessment === 'HIGH' ? 'destructive' : 'default'}>
                        {osintResults.osint_results.correlation.risk_assessment}
                      </Badge>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground font-mono">FONTES</div>
                      <div className="text-sm font-bold font-mono">
                        {osintResults.osint_results.correlation.sources.length}
                      </div>
                    </div>
                  </div>
                  
                  {/* Insights */}
                  {osintResults.osint_results.correlation.key_insights?.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-2">💡 INSIGHTS</div>
                      <ul className="list-disc list-inside space-y-1 text-sm font-mono">
                        {osintResults.osint_results.correlation.key_insights.map((insight: string, i: number) => (
                          <li key={i}>{insight}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {/* Achados detalhados */}
                  {osintResults.osint_results.findings?.length > 0 && (
                    <div>
                      <div className="text-xs text-muted-foreground font-mono mb-2">ACHADOS DETALHADOS</div>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {osintResults.osint_results.findings.map((finding: any, i: number) => (
                          <div key={i} className="p-3 border border-primary/20 rounded-sm bg-background/50">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline">{finding.type}</Badge>
                              <span className="text-xs text-muted-foreground font-mono">
                                Confiança: {(finding.confidence * 100).toFixed(0)}%
                              </span>
                            </div>
                            <div className="text-xs font-mono text-muted-foreground">
                              Fonte: {finding.source}
                            </div>
                            {finding.data && (
                              <div className="mt-2 text-xs font-mono">
                                {JSON.stringify(finding.data, null, 2).substring(0, 200)}...
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Dados Coletados */}
            {capture && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Contatos */}
                {capture.contacts && Array.isArray(capture.contacts) && capture.contacts.length > 0 ? (<>
                  <Card className="bg-card border-primary/20">
                    <CardHeader>
                      <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        CONTATOS ({(capture.contacts as any[]).length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {(capture.contacts as any[]).map((contact: any, i: number) => (
                          <div key={i} className="text-sm font-mono border-b border-border pb-2">
                            <div className="font-bold">{contact.name || 'Sem nome'}</div>
                            <div className="text-muted-foreground">{contact.phone}</div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>) : null}

                {/* Foto */}
                {capture.cameraImage && (
                  <Card className="bg-card border-primary/20">
                    <CardHeader>
                      <CardTitle className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        IMAGEM CAPTURADA
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <img 
                        src={capture.cameraImage} 
                        alt="Captura" 
                        className="w-full h-48 object-cover rounded border border-primary/20"
                      />
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
