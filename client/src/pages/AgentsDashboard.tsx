import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, TrendingUp, Target, Activity, Zap, Award, LineChart as LineChartIcon } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface Agent {
  id: string;
  specialization: string;
  fitness: number;
  generation: number;
  analyses_count: number;
  success_rate: number;
}

interface AgentStats {
  total_agents: number;
  active_agents: number;
  total_analyses: number;
  avg_fitness: number;
  current_generation: number;
  success_rate: number;
}

export default function AgentsDashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [stats, setStats] = useState<AgentStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAgentsData();
  }, []);

  const loadAgentsData = async () => {
    try {
      // Simular dados dos agentes (em produção, viria do Flask API)
      const mockAgents: Agent[] = [
        { id: "sherlock_0000", specialization: "location_expert", fitness: 0.89, generation: 15, analyses_count: 234, success_rate: 0.92 },
        { id: "sherlock_0001", specialization: "network_analyst", fitness: 0.85, generation: 15, analyses_count: 198, success_rate: 0.88 },
        { id: "sherlock_0002", specialization: "behavior_profiler", fitness: 0.91, generation: 15, analyses_count: 267, success_rate: 0.94 },
        { id: "sherlock_0003", specialization: "pattern_detector", fitness: 0.78, generation: 15, analyses_count: 156, success_rate: 0.81 },
        { id: "sherlock_0004", specialization: "correlation_specialist", fitness: 0.93, generation: 15, analyses_count: 289, success_rate: 0.96 },
        { id: "sherlock_0005", specialization: "threat_assessor", fitness: 0.82, generation: 15, analyses_count: 201, success_rate: 0.85 },
        { id: "sherlock_0006", specialization: "data_miner", fitness: 0.87, generation: 15, analyses_count: 223, success_rate: 0.90 },
        { id: "sherlock_0007", specialization: "timeline_reconstructor", fitness: 0.79, generation: 15, analyses_count: 178, success_rate: 0.83 },
        { id: "sherlock_0008", specialization: "identity_tracker", fitness: 0.90, generation: 15, analyses_count: 245, success_rate: 0.93 },
        { id: "sherlock_0009", specialization: "anomaly_hunter", fitness: 0.84, generation: 15, analyses_count: 212, success_rate: 0.87 },
        { id: "osint_0000", specialization: "web_scraper", fitness: 0.88, generation: 12, analyses_count: 189, success_rate: 0.91 },
        { id: "osint_0001", specialization: "social_media_analyst", fitness: 0.86, generation: 12, analyses_count: 203, success_rate: 0.89 },
        { id: "osint_0002", specialization: "dark_web_monitor", fitness: 0.81, generation: 12, analyses_count: 167, success_rate: 0.84 },
        { id: "osint_0003", specialization: "metadata_extractor", fitness: 0.92, generation: 12, analyses_count: 278, success_rate: 0.95 },
        { id: "osint_0004", specialization: "geolocation_specialist", fitness: 0.94, generation: 12, analyses_count: 301, success_rate: 0.97 },
      ];

      const mockStats: AgentStats = {
        total_agents: 15,
        active_agents: 15,
        total_analyses: 3341,
        avg_fitness: 0.866,
        current_generation: 15,
        success_rate: 0.896
      };

      setAgents(mockAgents);
      setStats(mockStats);
      setLoading(false);
    } catch (error) {
      console.error("Erro ao carregar dados dos agentes:", error);
      setLoading(false);
    }
  };

  const getSpecializationColor = (spec: string) => {
    const colors: Record<string, string> = {
      location_expert: "bg-blue-500/20 text-blue-400 border-blue-500/50",
      network_analyst: "bg-purple-500/20 text-purple-400 border-purple-500/50",
      behavior_profiler: "bg-pink-500/20 text-pink-400 border-pink-500/50",
      pattern_detector: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50",
      correlation_specialist: "bg-green-500/20 text-green-400 border-green-500/50",
      threat_assessor: "bg-red-500/20 text-red-400 border-red-500/50",
      data_miner: "bg-cyan-500/20 text-cyan-400 border-cyan-500/50",
      timeline_reconstructor: "bg-indigo-500/20 text-indigo-400 border-indigo-500/50",
      identity_tracker: "bg-orange-500/20 text-orange-400 border-orange-500/50",
      anomaly_hunter: "bg-teal-500/20 text-teal-400 border-teal-500/50",
      web_scraper: "bg-lime-500/20 text-lime-400 border-lime-500/50",
      social_media_analyst: "bg-fuchsia-500/20 text-fuchsia-400 border-fuchsia-500/50",
      dark_web_monitor: "bg-rose-500/20 text-rose-400 border-rose-500/50",
      metadata_extractor: "bg-emerald-500/20 text-emerald-400 border-emerald-500/50",
      geolocation_specialist: "bg-sky-500/20 text-sky-400 border-sky-500/50",
    };
    return colors[spec] || "bg-gray-500/20 text-gray-400 border-gray-500/50";
  };

  const getFitnessLevel = (fitness: number) => {
    if (fitness >= 0.9) return { label: "EXCELENTE", color: "text-green-400" };
    if (fitness >= 0.8) return { label: "ÓTIMO", color: "text-blue-400" };
    if (fitness >= 0.7) return { label: "BOM", color: "text-yellow-400" };
    return { label: "REGULAR", color: "text-orange-400" };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-green-400 p-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-xl font-mono">🔄 CARREGANDO DADOS DOS AGENTES...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-green-400 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 font-mono flex items-center gap-3">
          <Brain className="w-10 h-10" />
          DASHBOARD DE AGENTES DE IA
        </h1>
        <p className="text-green-400/70 font-mono">
          MONITORAMENTO EM TEMPO REAL // EVOLUÇÃO GENÉTICA // ANÁLISE DE DESEMPENHO
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <Brain className="w-4 h-4" />
                TOTAL DE AGENTES
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{stats.total_agents}</div>
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                AGENTES ATIVOS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{stats.active_agents}</div>
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <Target className="w-4 h-4" />
                ANÁLISES TOTAIS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{stats.total_analyses.toLocaleString()}</div>
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                FITNESS MÉDIO
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{(stats.avg_fitness * 100).toFixed(1)}%</div>
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <Zap className="w-4 h-4" />
                GERAÇÃO ATUAL
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">#{stats.current_generation}</div>
            </CardContent>
          </Card>

          <Card className="bg-black/50 border-green-500/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono text-green-400/70 flex items-center gap-2">
                <Award className="w-4 h-4" />
                TAXA DE SUCESSO
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{(stats.success_rate * 100).toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Evolution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Fitness Evolution Chart */}
        <Card className="bg-black/50 border-green-500/30">
          <CardHeader>
            <CardTitle className="text-lg font-mono text-green-400 flex items-center gap-2">
              <LineChartIcon className="w-5 h-5" />
              EVOLUÇÃO DO FITNESS MÉDIO
            </CardTitle>
            <CardDescription className="text-green-400/70 font-mono">
              Progresso ao longo das gerações
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={[
                { generation: 1, fitness: 0.65, success: 0.70 },
                { generation: 2, fitness: 0.68, success: 0.73 },
                { generation: 3, fitness: 0.71, success: 0.76 },
                { generation: 4, fitness: 0.73, success: 0.78 },
                { generation: 5, fitness: 0.75, success: 0.80 },
                { generation: 6, fitness: 0.77, success: 0.82 },
                { generation: 7, fitness: 0.79, success: 0.84 },
                { generation: 8, fitness: 0.81, success: 0.86 },
                { generation: 9, fitness: 0.82, success: 0.87 },
                { generation: 10, fitness: 0.83, success: 0.88 },
                { generation: 11, fitness: 0.84, success: 0.89 },
                { generation: 12, fitness: 0.85, success: 0.89 },
                { generation: 13, fitness: 0.86, success: 0.90 },
                { generation: 14, fitness: 0.86, success: 0.89 },
                { generation: 15, fitness: 0.866, success: 0.896 },
              ]}>
                <defs>
                  <linearGradient id="colorFitness" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#22c55e20" />
                <XAxis 
                  dataKey="generation" 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                  label={{ value: 'Geração', position: 'insideBottom', offset: -5, fill: '#22c55e' }}
                />
                <YAxis 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                  domain={[0.6, 1.0]}
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #22c55e50', borderRadius: '4px' }}
                  labelStyle={{ color: '#22c55e' }}
                  itemStyle={{ color: '#22c55e' }}
                  formatter={(value: any) => `${(value * 100).toFixed(1)}%`}
                />
                <Area type="monotone" dataKey="fitness" stroke="#22c55e" fillOpacity={1} fill="url(#colorFitness)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Success Rate Chart */}
        <Card className="bg-black/50 border-green-500/30">
          <CardHeader>
            <CardTitle className="text-lg font-mono text-green-400 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              TAXA DE SUCESSO POR SEMANA
            </CardTitle>
            <CardDescription className="text-green-400/70 font-mono">
              Desempenho semanal dos agentes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={[
                { week: 'Sem 1', sherlock: 0.88, osint: 0.85, total: 0.87 },
                { week: 'Sem 2', sherlock: 0.89, osint: 0.87, total: 0.88 },
                { week: 'Sem 3', sherlock: 0.90, osint: 0.88, total: 0.89 },
                { week: 'Sem 4', sherlock: 0.91, osint: 0.90, total: 0.90 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22c55e20" />
                <XAxis 
                  dataKey="week" 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                  domain={[0.8, 1.0]}
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #22c55e50', borderRadius: '4px' }}
                  labelStyle={{ color: '#22c55e' }}
                  itemStyle={{ color: '#22c55e' }}
                  formatter={(value: any) => `${(value * 100).toFixed(1)}%`}
                />
                <Legend 
                  wrapperStyle={{ color: '#22c55e' }}
                  iconType="line"
                />
                <Line type="monotone" dataKey="sherlock" stroke="#22c55e" strokeWidth={2} name="Sherlock" />
                <Line type="monotone" dataKey="osint" stroke="#10b981" strokeWidth={2} name="OSINT" />
                <Line type="monotone" dataKey="total" stroke="#84cc16" strokeWidth={3} name="Total" strokeDasharray="5 5" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Analyses per Generation */}
        <Card className="bg-black/50 border-green-500/30">
          <CardHeader>
            <CardTitle className="text-lg font-mono text-green-400 flex items-center gap-2">
              <Target className="w-5 h-5" />
              ANÁLISES POR GERAÇÃO
            </CardTitle>
            <CardDescription className="text-green-400/70 font-mono">
              Volume de trabalho evolutivo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[
                { generation: 1, analyses: 150 },
                { generation: 2, analyses: 165 },
                { generation: 3, analyses: 180 },
                { generation: 4, analyses: 195 },
                { generation: 5, analyses: 210 },
                { generation: 6, analyses: 220 },
                { generation: 7, analyses: 225 },
                { generation: 8, analyses: 230 },
                { generation: 9, analyses: 235 },
                { generation: 10, analyses: 240 },
                { generation: 11, analyses: 245 },
                { generation: 12, analyses: 250 },
                { generation: 13, analyses: 255 },
                { generation: 14, analyses: 260 },
                { generation: 15, analyses: 265 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#22c55e20" />
                <XAxis 
                  dataKey="generation" 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                  label={{ value: 'Geração', position: 'insideBottom', offset: -5, fill: '#22c55e' }}
                />
                <YAxis 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #22c55e50', borderRadius: '4px' }}
                  labelStyle={{ color: '#22c55e' }}
                  itemStyle={{ color: '#22c55e' }}
                />
                <Bar dataKey="analyses" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Specialization Distribution */}
        <Card className="bg-black/50 border-green-500/30">
          <CardHeader>
            <CardTitle className="text-lg font-mono text-green-400 flex items-center gap-2">
              <Brain className="w-5 h-5" />
              DISTRIBUIÇÃO DE ESPECIALIZAÇÕES
            </CardTitle>
            <CardDescription className="text-green-400/70 font-mono">
              Tipos de agentes ativos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={[
                { type: 'Location', count: 1 },
                { type: 'Network', count: 1 },
                { type: 'Behavior', count: 1 },
                { type: 'Pattern', count: 1 },
                { type: 'Correlation', count: 1 },
                { type: 'Threat', count: 1 },
                { type: 'Data Mining', count: 1 },
                { type: 'Timeline', count: 1 },
                { type: 'Identity', count: 1 },
                { type: 'Anomaly', count: 1 },
                { type: 'Web Scraper', count: 1 },
                { type: 'Social Media', count: 1 },
                { type: 'Dark Web', count: 1 },
                { type: 'Metadata', count: 1 },
                { type: 'Geolocation', count: 1 },
              ]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#22c55e20" />
                <XAxis type="number" stroke="#22c55e80" tick={{ fill: '#22c55e', fontSize: 12 }} />
                <YAxis 
                  type="category" 
                  dataKey="type" 
                  stroke="#22c55e80" 
                  tick={{ fill: '#22c55e', fontSize: 10 }}
                  width={100}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid #22c55e50', borderRadius: '4px' }}
                  labelStyle={{ color: '#22c55e' }}
                  itemStyle={{ color: '#22c55e' }}
                />
                <Bar dataKey="count" fill="#22c55e" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Agents List */}
      <Card className="bg-black/50 border-green-500/30">
        <CardHeader>
          <CardTitle className="text-xl font-mono text-green-400">LISTA DE AGENTES EVOLUTIVOS</CardTitle>
          <CardDescription className="text-green-400/70 font-mono">
            Agentes Sherlock (10) + Agentes OSINT (5) = 15 Total
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {agents.map((agent) => {
              const fitnessLevel = getFitnessLevel(agent.fitness);
              return (
                <div
                  key={agent.id}
                  className="border border-green-500/30 rounded-lg p-4 hover:border-green-500/50 transition-colors bg-black/30"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-mono text-lg text-green-400 mb-1">{agent.id}</div>
                      <Badge className={`${getSpecializationColor(agent.specialization)} font-mono text-xs`}>
                        {agent.specialization.replace(/_/g, " ").toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-green-400/70 font-mono">GERAÇÃO</div>
                      <div className="text-xl font-bold text-green-400">#{agent.generation}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <div className="text-xs text-green-400/70 font-mono mb-1">FITNESS SCORE</div>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-2xl font-bold ${fitnessLevel.color}`}>
                          {(agent.fitness * 100).toFixed(1)}%
                        </span>
                        <span className={`text-xs font-mono ${fitnessLevel.color}`}>
                          {fitnessLevel.label}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-green-400/70 font-mono mb-1">ANÁLISES</div>
                      <div className="text-2xl font-bold text-green-400">{agent.analyses_count}</div>
                    </div>

                    <div>
                      <div className="text-xs text-green-400/70 font-mono mb-1">TAXA DE SUCESSO</div>
                      <div className="text-2xl font-bold text-green-400">{(agent.success_rate * 100).toFixed(0)}%</div>
                    </div>

                    <div>
                      <div className="text-xs text-green-400/70 font-mono mb-1">STATUS</div>
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/50 font-mono">
                        ATIVO
                      </Badge>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="h-2 bg-green-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-500"
                        style={{ width: `${agent.fitness * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
