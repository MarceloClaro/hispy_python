import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database as DatabaseIcon, Search, Filter, Calendar, User, FileText, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function Database() {
  const [filterType, setFilterType] = useState<"all" | "osint" | "ip_tracking" | "exif_analysis">("all");
  
  const { data: investigations, isLoading } = trpc.investigations.list.useQuery({ limit: 100 });

  const filteredInvestigations = investigations?.filter(inv => 
    filterType === "all" || inv.type === filterType
  );

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "osint": return "OSINT";
      case "ip_tracking": return "Rastreamento IP";
      case "exif_analysis": return "Análise EXIF";
      default: return type;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "osint": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "ip_tracking": return "bg-primary/20 text-primary border-primary/30";
      case "exif_analysis": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="BANCO DE DADOS">BANCO DE DADOS</h1>
        <p className="text-muted-foreground font-mono text-sm">HISTÓRICO DE INVESTIGAÇÕES // ARQUIVO CRIPTOGRAFADO</p>
      </div>

      {/* Filters */}
      <Card className="bg-card border-primary/20 cyber-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
            <Filter className="w-4 h-4" />
            FILTROS DE BUSCA
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant={filterType === "all" ? "default" : "outline"}
              className={`font-mono text-xs ${filterType === "all" ? "bg-primary text-primary-foreground" : "border-primary/30 hover:bg-primary/10"}`}
              onClick={() => setFilterType("all")}
            >
              TODAS ({investigations?.length || 0})
            </Button>
            <Button 
              variant={filterType === "osint" ? "default" : "outline"}
              className={`font-mono text-xs ${filterType === "osint" ? "bg-primary text-primary-foreground" : "border-primary/30 hover:bg-primary/10"}`}
              onClick={() => setFilterType("osint")}
            >
              OSINT ({investigations?.filter(i => i.type === "osint").length || 0})
            </Button>
            <Button 
              variant={filterType === "ip_tracking" ? "default" : "outline"}
              className={`font-mono text-xs ${filterType === "ip_tracking" ? "bg-primary text-primary-foreground" : "border-primary/30 hover:bg-primary/10"}`}
              onClick={() => setFilterType("ip_tracking")}
            >
              RASTREAMENTO IP ({investigations?.filter(i => i.type === "ip_tracking").length || 0})
            </Button>
            <Button 
              variant={filterType === "exif_analysis" ? "default" : "outline"}
              className={`font-mono text-xs ${filterType === "exif_analysis" ? "bg-primary text-primary-foreground" : "border-primary/30 hover:bg-primary/10"}`}
              onClick={() => setFilterType("exif_analysis")}
            >
              ANÁLISE EXIF ({investigations?.filter(i => i.type === "exif_analysis").length || 0})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="bg-card border-primary/20 cyber-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
            <DatabaseIcon className="w-4 h-4" />
            REGISTROS ARMAZENADOS
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span className="ml-2 font-mono text-sm text-muted-foreground">CARREGANDO DADOS...</span>
            </div>
          ) : filteredInvestigations && filteredInvestigations.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {filteredInvestigations.map((inv) => {
                const jsonData = inv.data ? JSON.stringify(inv.data, null, 2) : "";
                return (
                <div 
                  key={inv.id} 
                  className="p-4 border border-primary/20 bg-primary/5 rounded-sm hover:bg-primary/10 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={`font-mono text-[10px] px-2 py-0.5 ${getTypeBadgeColor(inv.type)}`}>
                          {getTypeLabel(inv.type)}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono">
                          ID: #{inv.id.toString().padStart(5, '0')}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Search className="w-3 h-3 text-primary" />
                        <span className="font-mono text-foreground font-bold">{inv.target}</span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                        <Calendar className="w-3 h-3" />
                        {new Date(inv.createdAt).toLocaleString('pt-BR')}
                      </div>

                      <details className="mt-2">
                        <summary className="cursor-pointer text-xs font-mono text-primary hover:underline">
                          VER DADOS COMPLETOS
                        </summary>
                        <pre className="mt-2 p-3 bg-black/40 border border-primary/10 rounded text-[10px] font-mono text-primary/70 overflow-x-auto">
                          {jsonData}
                        </pre>
                      </details>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <FileText className="w-12 h-12 mb-4 opacity-50" />
              <p className="font-mono text-sm">NENHUM REGISTRO ENCONTRADO</p>
              <p className="font-mono text-xs mt-1">Execute investigações para popular o banco de dados</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
