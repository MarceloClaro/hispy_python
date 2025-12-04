import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Search, Loader2, CheckCircle2, AlertTriangle, User, FileText, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

/**
 * CPF Search Module - Integrates with public APIs
 * Searches: Cadastro Único, SUS Card, and other public databases
 */
export default function CPFSearch() {
  const [cpf, setCpf] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<any>(null);

  const saveInvestigation = trpc.investigations.create.useMutation();

  // Format CPF as user types (###.###.###-##)
  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    return value;
  };

  // Validate CPF algorithm
  const validateCPF = (cpf: string): boolean => {
    const numbers = cpf.replace(/\D/g, "");
    
    if (numbers.length !== 11) return false;
    if (/^(\d)\1+$/.test(numbers)) return false; // All same digits
    
    // Validate first check digit
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(numbers.charAt(i)) * (10 - i);
    }
    let checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;
    if (checkDigit !== parseInt(numbers.charAt(9))) return false;
    
    // Validate second check digit
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(numbers.charAt(i)) * (11 - i);
    }
    checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;
    if (checkDigit !== parseInt(numbers.charAt(10))) return false;
    
    return true;
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setCpf(formatted);
  };

  const searchCPF = async () => {
    if (!validateCPF(cpf)) {
      toast.error("CPF inválido", {
        description: "Por favor, verifique o número digitado.",
      });
      return;
    }

    setIsSearching(true);
    setResults(null);

    try {
      const cleanCPF = cpf.replace(/\D/g, "");
      
      // Search in multiple public APIs
      const searchResults = {
        cpf: cpf,
        valid: true,
        searches: [] as any[],
      };

      // 1. Brasil API - CPF validation and basic info
      try {
        toast.info("Consultando Brasil API...");
        const brasilApiResponse = await fetch(`https://brasilapi.com.br/api/cpf/v1/${cleanCPF}`);
        if (brasilApiResponse.ok) {
          const brasilApiData = await brasilApiResponse.json();
          searchResults.searches.push({
            source: "Brasil API",
            status: "success",
            data: brasilApiData,
          });
        } else {
          searchResults.searches.push({
            source: "Brasil API",
            status: "not_found",
            message: "CPF não encontrado na base pública",
          });
        }
      } catch (error) {
        searchResults.searches.push({
          source: "Brasil API",
          status: "error",
          message: "Erro ao consultar API",
        });
      }

      // 2. ReceitaWS - Public federal revenue data
      try {
        toast.info("Consultando Receita Federal...");
        const receitaResponse = await fetch(`https://www.receitaws.com.br/v1/cpf/${cleanCPF}`);
        if (receitaResponse.ok) {
          const receitaData = await receitaResponse.json();
          searchResults.searches.push({
            source: "Receita Federal",
            status: receitaData.status === "OK" ? "success" : "not_found",
            data: receitaData,
          });
        } else {
          searchResults.searches.push({
            source: "Receita Federal",
            status: "not_found",
            message: "CPF não encontrado",
          });
        }
      } catch (error) {
        searchResults.searches.push({
          source: "Receita Federal",
          status: "error",
          message: "Erro ao consultar API",
        });
      }

      // 3. SUS Card (Simulated - requires official API key)
      searchResults.searches.push({
        source: "Cartão SUS",
        status: "unavailable",
        message: "Requer chave de API oficial do Ministério da Saúde",
        note: "Para acesso real, solicite credenciais em: https://datasus.saude.gov.br/",
      });

      // 4. Cadastro Único (Simulated - requires official API key)
      searchResults.searches.push({
        source: "Cadastro Único",
        status: "unavailable",
        message: "Requer chave de API oficial do Ministério da Cidadania",
        note: "Para acesso real, solicite credenciais em: https://aplicacoes.mds.gov.br/sagi/",
      });

      setResults(searchResults);

      // Save investigation to database
      await saveInvestigation.mutateAsync({
        type: "cpf",
        target: cpf,
        data: searchResults,
      });

      toast.success("Busca concluída!", {
        description: `${searchResults.searches.filter(s => s.status === "success").length} fontes consultadas com sucesso.`,
      });
    } catch (error: any) {
      console.error("Erro na busca de CPF:", error);
      toast.error("Erro na busca", {
        description: error.message || "Erro ao consultar APIs públicas",
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gray-900/50 border-green-500/30 mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2">
              <User className="w-6 h-6 text-green-500" />
              Busca de CPF - Módulo OSINT
            </CardTitle>
            <p className="text-gray-400 text-sm mt-2">
              Consulta integrada em bases públicas: Brasil API, Receita Federal, Cartão SUS e Cadastro Único
            </p>
          </CardHeader>
          <CardContent>
            {/* Search Form */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="cpf" className="text-gray-300">
                  CPF (###.###.###-##)
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="cpf"
                    type="text"
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={handleCPFChange}
                    maxLength={14}
                    className="bg-gray-800 border-green-500/30 text-white"
                    disabled={isSearching}
                  />
                  <Button
                    onClick={searchCPF}
                    disabled={isSearching || !cpf}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Buscando...
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4 mr-2" />
                        Buscar
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  ⚖️ Uso restrito para fins acadêmicos e de pesquisa forense
                </p>
              </div>
            </div>

            {/* Results */}
            {results && (
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-2 text-green-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="font-bold">CPF Válido: {results.cpf}</span>
                </div>

                {results.searches.map((search: any, index: number) => (
                  <Card
                    key={index}
                    className={`bg-gray-800/50 ${
                      search.status === "success"
                        ? "border-green-500/30"
                        : search.status === "error"
                        ? "border-red-500/30"
                        : "border-yellow-500/30"
                    }`}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        {search.status === "success" && (
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                        )}
                        {search.status === "error" && (
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                        )}
                        {search.status === "not_found" && (
                          <FileText className="w-5 h-5 text-yellow-500" />
                        )}
                        {search.status === "unavailable" && (
                          <MapPin className="w-5 h-5 text-gray-500" />
                        )}
                        <span className="text-white">{search.source}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {search.status === "success" && search.data && (
                        <div className="space-y-2 text-sm text-gray-300">
                          <pre className="bg-gray-900 p-3 rounded overflow-x-auto">
                            {JSON.stringify(search.data, null, 2)}
                          </pre>
                        </div>
                      )}
                      {search.status !== "success" && (
                        <div className="text-sm text-gray-400">
                          <p>{search.message}</p>
                          {search.note && (
                            <p className="mt-2 text-xs text-gray-500">{search.note}</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Educational Info */}
        <Card className="bg-gray-900/30 border-blue-500/20">
          <CardContent className="pt-6">
            <h3 className="text-lg font-bold text-white mb-3">ℹ️ Informações Educativas</h3>
            <div className="text-sm text-gray-400 space-y-2">
              <p>
                <strong className="text-blue-400">Brasil API:</strong> API pública que valida CPF e retorna informações básicas de cadastro.
              </p>
              <p>
                <strong className="text-blue-400">Receita Federal:</strong> Consulta dados públicos da Receita Federal (ReceitaWS).
              </p>
              <p>
                <strong className="text-blue-400">Cartão SUS:</strong> Requer credenciais oficiais do DATASUS para acesso a dados de saúde pública.
              </p>
              <p>
                <strong className="text-blue-400">Cadastro Único:</strong> Requer credenciais oficiais do Ministério da Cidadania para acesso a dados sociais.
              </p>
              <p className="text-yellow-400 mt-4">
                ⚠️ <strong>Ética e Legalidade:</strong> Este módulo deve ser usado exclusivamente para fins acadêmicos, de pesquisa forense ou investigações autorizadas. O uso indevido de dados pessoais é crime (LGPD - Lei 13.709/2018).
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
