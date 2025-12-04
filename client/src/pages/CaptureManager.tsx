import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Plus, 
  Copy, 
  CheckCircle2, 
  Clock, 
  XCircle,
  ExternalLink,
  Loader2,
  Trash2
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CaptureManager() {
  const [targetName, setTargetName] = useState("");
  const [targetPhone, setTargetPhone] = useState("");
  const [expiresInHours, setExpiresInHours] = useState(24);

  const { data: tokens, refetch } = trpc.capture.getTokens.useQuery();
  const { data: captures } = trpc.capture.getCaptures.useQuery({ limit: 50 });
  const createToken = trpc.capture.createToken.useMutation();
  const deleteExpiredTokens = trpc.capture.deleteExpiredTokens.useMutation();

  const handleCreateToken = async () => {
    try {
      const result = await createToken.mutateAsync({
        targetName: targetName || undefined,
        targetPhone: targetPhone || undefined,
        expiresInHours,
      });

      toast.success("Link de captura gerado com sucesso!");
      
      // Copy URL to clipboard
      await navigator.clipboard.writeText(result.url);
      toast.info("Link copiado para a área de transferência!");

      // Reset form
      setTargetName("");
      setTargetPhone("");
      setExpiresInHours(24);

      // Refresh tokens list
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Erro ao gerar link");
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Link copiado!");
    } catch (error) {
      toast.error("Erro ao copiar link");
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleString("pt-BR");
  };

  const isExpired = (expiresAt: Date | string) => {
    return new Date(expiresAt) < new Date();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-primary glitch" data-text="GERENCIADOR DE CAPTURA">
          GERENCIADOR DE CAPTURA
        </h1>
        <p className="text-muted-foreground mt-2">
          Gere links únicos para captura forense remota via WhatsApp
        </p>
      </div>

      {/* Create new token */}
      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <Plus className="w-5 h-5" />
            Gerar Novo Link de Captura
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="targetName">Nome do Alvo (Opcional)</Label>
              <Input
                id="targetName"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="Ex: João Silva"
                className="bg-background/50 border-primary/30"
              />
            </div>
            <div>
              <Label htmlFor="targetPhone">Telefone do Alvo (Opcional)</Label>
              <Input
                id="targetPhone"
                value={targetPhone}
                onChange={(e) => setTargetPhone(e.target.value)}
                placeholder="Ex: +5588981587145"
                className="bg-background/50 border-primary/30"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="expiresIn">Validade do Link (horas)</Label>
            <Input
              id="expiresIn"
              type="number"
              value={expiresInHours}
              onChange={(e) => setExpiresInHours(Number(e.target.value))}
              min={1}
              max={168}
              className="bg-background/50 border-primary/30"
            />
            <p className="text-xs text-muted-foreground mt-1">
              O link expirará em {expiresInHours} hora(s) após a criação
            </p>
          </div>

          <Button
            onClick={handleCreateToken}
            disabled={createToken.isPending}
            className="w-full"
          >
            {createToken.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Gerar Link de Captura
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Tokens list */}
      <Card className="border-primary/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-primary">Links Gerados</CardTitle>
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                if (confirm("Tem certeza que deseja deletar todos os links expirados?")) {
                  try {
                    const result = await deleteExpiredTokens.mutateAsync();
                    toast.success(`${result.deletedCount} link(s) expirado(s) deletado(s)!`);
                    refetch();
                  } catch (error: any) {
                    toast.error(error.message || "Erro ao deletar links");
                  }
                }
              }}
              disabled={deleteExpiredTokens.isPending}
            >
              {deleteExpiredTokens.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Limpando...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Limpar Expirados
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!tokens || tokens.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum link gerado ainda
            </p>
          ) : (
            <div className="space-y-3">
              {tokens.map((token: any) => (
                <div
                  key={token.id}
                  className={`p-4 border rounded ${
                    token.isUsed
                      ? "border-green-500/30 bg-green-500/5"
                      : isExpired(token.expiresAt)
                      ? "border-destructive/30 bg-destructive/5"
                      : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      {token.targetName && (
                        <p className="font-semibold text-sm">{token.targetName}</p>
                      )}
                      {token.targetPhone && (
                        <p className="text-xs text-muted-foreground">{token.targetPhone}</p>
                      )}
                      <p className="text-xs font-mono text-muted-foreground break-all">
                        {window.location.origin}/capture/{token.token}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Criado: {formatDate(token.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          Expira: {formatDate(token.expiresAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {token.isUsed ? (
                        <div className="flex items-center gap-1 text-green-500 text-xs">
                          <CheckCircle2 className="w-4 h-4" />
                          Usado
                        </div>
                      ) : isExpired(token.expiresAt) ? (
                        <div className="flex items-center gap-1 text-destructive text-xs">
                          <XCircle className="w-4 h-4" />
                          Expirado
                        </div>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(`${window.location.origin}/capture/${token.token}`)}
                          >
                            <Copy className="w-3 h-3 mr-1" />
                            Copiar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(`/capture/${token.token}`, '_blank')}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Abrir
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Captures list */}
      <Card className="border-primary/30">
        <CardHeader>
          <CardTitle className="text-primary">Capturas Recebidas</CardTitle>
        </CardHeader>
        <CardContent>
          {!captures || captures.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma captura recebida ainda
            </p>
          ) : (
            <div className="space-y-3">
              {captures.map((capture: any) => (
                <div
                  key={capture.id}
                  className="p-4 border border-green-500/30 bg-green-500/5 rounded"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="font-semibold text-sm flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        Captura #{capture.id}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(capture.capturedAt)}
                      </p>
                      {capture.ipAddress && (
                        <p className="text-xs font-mono">IP: {capture.ipAddress}</p>
                      )}
                      {capture.latitude && capture.longitude && (
                        <p className="text-xs font-mono">
                          GPS: {capture.latitude}, {capture.longitude}
                        </p>
                      )}
                      {capture.contacts && (
                        <p className="text-xs">
                          Contatos: {Array.isArray(capture.contacts) ? capture.contacts.length : 0}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
