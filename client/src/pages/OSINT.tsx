import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, User, AtSign, Hash, Globe, Loader2, ExternalLink, Info } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function OSINT() {
  const [query, setQuery] = useState("");
  const [generatedLinks, setGeneratedLinks] = useState<any[] | null>(null);

  const generateLinks = (type: string) => {
    if (!query) return;

    const links = [];
    const q = encodeURIComponent(query);

    if (type === "username") {
      links.push({ name: "Google Search", url: `https://www.google.com/search?q="${q}"` });
      links.push({ name: "Twitter/X", url: `https://twitter.com/search?q="${q}"&f=user` });
      links.push({ name: "Instagram", url: `https://www.instagram.com/${query}/` });
      links.push({ name: "Facebook", url: `https://www.facebook.com/public/${query}` });
      links.push({ name: "TikTok", url: `https://www.tiktok.com/@${query}` });
      links.push({ name: "Reddit", url: `https://www.reddit.com/user/${query}` });
      links.push({ name: "GitHub", url: `https://github.com/${query}` });
      links.push({ name: "NameCheckr", url: `https://www.namecheckr.com/` }); // Manual check
    } else if (type === "email") {
      links.push({ name: "Google (Dork)", url: `https://www.google.com/search?q="${q}"` });
      links.push({ name: "Have I Been Pwned", url: `https://haveibeenpwned.com/account/${query}` });
      links.push({ name: "Hunter.io", url: `https://hunter.io/email-verifier/${query}` });
      links.push({ name: "Epieos", url: `https://epieos.com/?q=${query}` });
    } else if (type === "phone") {
      links.push({ name: "Google Search", url: `https://www.google.com/search?q="${q}"` });
      links.push({ name: "WhatsApp Web", url: `https://web.whatsapp.com/send?phone=${query.replace(/[^0-9]/g, '')}` });
      links.push({ name: "TrueCaller", url: `https://www.truecaller.com/search/br/${query}` });
    } else if (type === "domain") {
      links.push({ name: "Whois", url: `https://who.is/whois/${query}` });
      links.push({ name: "DNS Dumpster", url: `https://dnsdumpster.com/` });
      links.push({ name: "Wayback Machine", url: `https://web.archive.org/web/*/${query}` });
      links.push({ name: "Subdomain Finder", url: `https://subdomainfinder.c99.nl/scans/${query}` });
    }

    setGeneratedLinks(links);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-primary tracking-tight glitch-text" data-text="MÓDULO DE BUSCA OSINT">MÓDULO DE BUSCA OSINT</h1>
        <p className="text-muted-foreground font-mono text-sm">INTELIGÊNCIA DE FONTES ABERTAS // RECONHECIMENTO DE MÍDIA SOCIAL</p>
      </div>

      <Card className="bg-card border-primary/20 cyber-border">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
              <Search className="w-4 h-4" />
              PARÂMETROS DO ALVO
            </CardTitle>
            <Tooltip>
              <TooltipTrigger>
                <Info className="w-4 h-4 text-muted-foreground hover:text-primary cursor-help" />
              </TooltipTrigger>
              <TooltipContent className="bg-card border border-primary text-foreground font-mono text-xs max-w-[250px]">
                <p>Selecione o tipo de dado que você possui (Nome de Usuário, Email, Telefone ou Domínio) e digite para gerar links de investigação direta.</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="username" className="w-full" onValueChange={() => { setQuery(""); setGeneratedLinks(null); }}>
            <TabsList className="grid w-full grid-cols-4 bg-muted/20 border border-primary/10 mb-6">
              <TabsTrigger value="username" className="font-mono text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">USUÁRIO</TabsTrigger>
              <TabsTrigger value="email" className="font-mono text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">EMAIL</TabsTrigger>
              <TabsTrigger value="phone" className="font-mono text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">TELEFONE</TabsTrigger>
              <TabsTrigger value="domain" className="font-mono text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary">DOMÍNIO</TabsTrigger>
            </TabsList>
            
            <TabsContent value="username" className="space-y-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    placeholder="Digite o nome de usuário do alvo..." 
                    className="pl-10 bg-background/50 border-primary/20 focus:border-primary font-mono"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={() => generateLinks("username")} 
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono font-bold min-w-[120px]"
                >
                  GERAR LINKS
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="email" className="space-y-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    placeholder="Digite o email do alvo..." 
                    className="pl-10 bg-background/50 border-primary/20 focus:border-primary font-mono"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={() => generateLinks("email")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono font-bold min-w-[120px]"
                >
                  GERAR LINKS
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="phone" className="space-y-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    placeholder="Digite o telefone (ex: +5511999999999)..." 
                    className="pl-10 bg-background/50 border-primary/20 focus:border-primary font-mono"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={() => generateLinks("phone")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono font-bold min-w-[120px]"
                >
                  GERAR LINKS
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="domain" className="space-y-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input 
                    placeholder="Digite o domínio (ex: site.com)..." 
                    className="pl-10 bg-background/50 border-primary/20 focus:border-primary font-mono"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={() => generateLinks("domain")}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono font-bold min-w-[120px]"
                >
                  GERAR LINKS
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {generatedLinks && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="bg-card border-primary/20 cyber-border col-span-1 md:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-primary font-mono flex items-center gap-2">
                <ExternalLink className="w-4 h-4" />
                LINKS DE INVESTIGAÇÃO GERADOS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {generatedLinks.map((link, index) => (
                  <a 
                    key={index} 
                    href={link.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-4 border border-primary/30 bg-primary/5 rounded-sm flex flex-col gap-2 hover:bg-primary/10 transition-colors group"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold font-mono text-sm text-foreground group-hover:text-primary transition-colors">{link.name}</span>
                      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div className="text-xs font-mono text-muted-foreground truncate">
                      {link.url}
                    </div>
                  </a>
                ))}
              </div>
              <div className="mt-6 p-4 bg-muted/10 border border-muted rounded-sm">
                <p className="text-xs font-mono text-muted-foreground flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  DICA: Clique nos cartões acima para abrir as ferramentas de busca em uma nova aba. Os links já contêm os parâmetros de busca otimizados para o alvo especificado.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
