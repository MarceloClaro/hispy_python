import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Globe, Lock, Users, Wifi, AlertTriangle, Terminal, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function Home() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="PAINEL OPERACIONAL">PAINEL OPERACIONAL</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">STATUS DO SISTEMA: <span className="text-primary">ONLINE</span> | CRIPTOGRAFIA: <span className="text-primary">AES-256</span></p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 font-mono text-xs">
            <Terminal className="w-3 h-3 mr-2" />
            EXECUTAR DIAGNÓSTICO
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono text-xs font-bold">
            NOVA INVESTIGAÇÃO
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card border-primary/20 cyber-border group hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">ALVOS ATIVOS</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">12</div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              <span className="text-primary">+2</span> desde o último login
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-primary/20 cyber-border group hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">DADOS INTERCEPTADOS</CardTitle>
            <Wifi className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">2.4 GB</div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              <span className="text-primary">+15%</span> uso de banda
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-primary/20 cyber-border group hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">NÓS GLOBAIS</CardTitle>
            <Globe className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">84</div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              <span className="text-destructive">3</span> nós offline
            </p>
          </CardContent>
        </Card>
        
        <Card className="bg-card border-primary/20 cyber-border group hover:border-primary/50 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground font-mono">NÍVEL DE AMEAÇA</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">ALTO</div>
            <p className="text-xs text-muted-foreground mt-1 font-mono">
              <span className="text-destructive">5</span> alertas críticos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Live Feed / Map Placeholder */}
        <Card className="col-span-1 lg:col-span-2 bg-card border-primary/20 cyber-border h-[400px] flex flex-col">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
                <Activity className="w-4 h-4" />
                FEED DE GEOLOCALIZAÇÃO AO VIVO
              </CardTitle>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-muted-foreground hover:text-primary cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="bg-card border border-primary text-foreground font-mono text-xs max-w-[200px]">
                  <p>Este painel mostra a atividade de rastreamento em tempo real. Em uma operação real, aqui apareceriam os pontos de conexão dos alvos.</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </CardHeader>
          <CardContent className="flex-1 bg-black/40 m-4 border border-primary/10 relative overflow-hidden flex items-center justify-center">
            <div className="absolute inset-0 grid grid-cols-[repeat(20,1fr)] grid-rows-[repeat(20,1fr)] opacity-10">
              {Array.from({ length: 400 }).map((_, i) => (
                <div key={i} className="border-[0.5px] border-primary/30" />
              ))}
            </div>
            <div className="text-muted-foreground font-mono text-xs animate-pulse">
              AGUARDANDO UPLINK DE SATÉLITE...
            </div>
            
            {/* Radar Effect */}
            <div className="absolute w-64 h-64 border border-primary/30 rounded-full flex items-center justify-center">
              <div className="w-48 h-48 border border-primary/20 rounded-full flex items-center justify-center">
                <div className="w-32 h-32 border border-primary/10 rounded-full" />
              </div>
              <div className="absolute w-1/2 h-1/2 top-0 right-0 bg-gradient-to-t from-transparent to-primary/20 origin-bottom-left animate-[spin_4s_linear_infinite]" style={{ borderTopRightRadius: '100%' }} />
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity Log */}
        <Card className="col-span-1 bg-card border-primary/20 cyber-border h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
              <Lock className="w-4 h-4" />
              LOGS DO SISTEMA
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden relative">
            <div className="absolute inset-0 p-4 space-y-3 font-mono text-xs overflow-y-auto">
              {[
                { time: "10:42:15", type: "INFO", msg: "Conexão estabelecida com Node_Alpha" },
                { time: "10:42:18", type: "AVISO", msg: "Perda de pacote detectada no setor 7" },
                { time: "10:43:05", type: "SUCESSO", msg: "Alvo adquirido: ID #99281" },
                { time: "10:44:22", type: "INFO", msg: "Chave de descriptografia gerada" },
                { time: "10:45:01", type: "ERRO", msg: "Tempo limite de conexão proxy" },
                { time: "10:45:15", type: "INFO", msg: "Tentando reconexão..." },
                { time: "10:45:18", type: "SUCESSO", msg: "Conexão restaurada" },
                { time: "10:46:45", type: "INFO", msg: "Sincronização de fluxo de dados iniciada" },
                { time: "10:47:12", type: "AVISO", msg: "Alta latência no uplink" },
                { time: "10:48:30", type: "INFO", msg: "Verificação do sistema completa" },
              ].map((log, i) => (
                <div key={i} className="flex gap-2 border-b border-primary/5 pb-2 last:border-0">
                  <span className="text-muted-foreground opacity-50">[{log.time}]</span>
                  <span className={
                    log.type === "INFO" ? "text-blue-400" :
                    log.type === "AVISO" ? "text-yellow-400" :
                    log.type === "ERRO" ? "text-red-500" :
                    "text-primary"
                  }>{log.type}</span>
                  <span className="text-foreground/80 truncate">{log.msg}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
