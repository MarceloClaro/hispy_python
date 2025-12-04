#!/usr/bin/env python3
"""
Hi Spy - Sistema SHERLOCK
Agentes Evolutivos com Algoritmo Genético para Investigação Preditiva

Inspirado em Sherlock Holmes: dedução, correlação de dados e análise preditiva
"""

import random
from typing import List, Dict, Any
from dataclasses import dataclass
import numpy as np
from groq import Groq
import os

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "***REMOVED***")
groq_client = Groq(api_key=GROQ_API_KEY)


@dataclass
class InvestigationGene:
    """
    Gene de investigação - representa uma estratégia de análise
    """
    focus_area: str  # 'location', 'contacts', 'images', 'behavior', 'network'
    weight: float  # Peso da importância (0.0 a 1.0)
    analysis_depth: int  # Profundidade da análise (1-5)
    correlation_threshold: float  # Limiar de correlação (0.0 a 1.0)
    
    def mutate(self, mutation_rate: float = 0.1):
        """Mutação genética"""
        if random.random() < mutation_rate:
            self.weight = max(0.0, min(1.0, self.weight + random.uniform(-0.2, 0.2)))
        if random.random() < mutation_rate:
            self.analysis_depth = max(1, min(5, self.analysis_depth + random.choice([-1, 1])))
        if random.random() < mutation_rate:
            self.correlation_threshold = max(0.0, min(1.0, self.correlation_threshold + random.uniform(-0.1, 0.1)))


@dataclass
class SherlockAgent:
    """
    Agente Sherlock - Investigador Digital Evolutivo
    """
    agent_id: str
    genes: List[InvestigationGene]
    fitness_score: float = 0.0
    investigations_count: int = 0
    success_rate: float = 0.0
    specialization: str = "generalist"  # generalist, location_expert, network_analyst, behavior_profiler
    
    def calculate_fitness(self, investigation_results: Dict[str, Any]) -> float:
        """
        Calcula fitness do agente baseado nos resultados da investigação
        """
        # Métricas de sucesso
        data_quality = investigation_results.get('data_quality', 0.5)
        insights_found = investigation_results.get('insights_count', 0)
        correlations_made = investigation_results.get('correlations', 0)
        prediction_accuracy = investigation_results.get('prediction_accuracy', 0.5)
        
        # Fórmula de fitness
        fitness = (
            data_quality * 0.3 +
            min(insights_found / 10, 1.0) * 0.3 +
            min(correlations_made / 5, 1.0) * 0.2 +
            prediction_accuracy * 0.2
        )
        
        self.fitness_score = fitness
        self.investigations_count += 1
        self.success_rate = (self.success_rate * (self.investigations_count - 1) + fitness) / self.investigations_count
        
        return fitness
    
    def crossover(self, other: 'SherlockAgent') -> 'SherlockAgent':
        """
        Crossover genético entre dois agentes
        """
        # Ponto de corte aleatório
        crossover_point = random.randint(1, len(self.genes) - 1)
        
        # Combinar genes
        new_genes = self.genes[:crossover_point] + other.genes[crossover_point:]
        
        # Criar novo agente
        new_agent = SherlockAgent(
            agent_id=f"sherlock_{random.randint(1000, 9999)}",
            genes=new_genes,
            specialization=random.choice([self.specialization, other.specialization])
        )
        
        return new_agent
    
    def investigate(self, capture_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Realiza investigação usando os genes do agente
        """
        insights = []
        correlations = []
        predictions = []
        
        # Analisar cada área de foco baseado nos genes
        for gene in self.genes:
            if gene.focus_area == 'location' and capture_data.get('latitude'):
                insight = self._analyze_location(capture_data, gene)
                insights.append(insight)
            
            elif gene.focus_area == 'contacts' and capture_data.get('contacts'):
                insight = self._analyze_contacts(capture_data, gene)
                insights.append(insight)
            
            elif gene.focus_area == 'behavior':
                insight = self._analyze_behavior(capture_data, gene)
                insights.append(insight)
            
            elif gene.focus_area == 'network':
                correlation = self._analyze_network_patterns(capture_data, gene)
                correlations.append(correlation)
        
        # Fazer predições
        prediction = self._make_predictions(insights, correlations)
        predictions.append(prediction)
        
        return {
            "agent_id": self.agent_id,
            "specialization": self.specialization,
            "insights": insights,
            "correlations": correlations,
            "predictions": predictions,
            "confidence": self.fitness_score
        }
    
    def _analyze_location(self, data: Dict, gene: InvestigationGene) -> str:
        """Análise de localização"""
        lat, lon = data.get('latitude'), data.get('longitude')
        return f"📍 Localização: {lat}, {lon} - Análise profundidade {gene.analysis_depth}"
    
    def _analyze_contacts(self, data: Dict, gene: InvestigationGene) -> str:
        """Análise de contatos"""
        contacts = data.get('contacts', [])
        return f"👥 {len(contacts)} contatos analisados - Peso {gene.weight:.2f}"
    
    def _analyze_behavior(self, data: Dict, gene: InvestigationGene) -> str:
        """Análise comportamental"""
        return f"🧠 Padrão comportamental detectado - Confiança {gene.correlation_threshold:.2f}"
    
    def _analyze_network_patterns(self, data: Dict, gene: InvestigationGene) -> str:
        """Análise de padrões de rede"""
        return f"🕸️ Correlação de rede identificada - Limiar {gene.correlation_threshold:.2f}"
    
    def _make_predictions(self, insights: List, correlations: List) -> str:
        """Fazer predições baseadas em insights"""
        return f"🔮 Predição: {len(insights)} insights, {len(correlations)} correlações"


class SherlockEvolutionarySystem:
    """
    Sistema Evolutivo Sherlock - Gerencia população de agentes investigadores
    """
    
    def __init__(self, population_size: int = 10):
        self.population_size = population_size
        self.population: List[SherlockAgent] = []
        self.generation = 0
        self.best_agent: SherlockAgent = None
        self.evolution_history = []
        
        # Inicializar população
        self._initialize_population()
    
    def _initialize_population(self):
        """Criar população inicial de agentes"""
        focus_areas = ['location', 'contacts', 'images', 'behavior', 'network']
        specializations = ['generalist', 'location_expert', 'network_analyst', 'behavior_profiler']
        
        for i in range(self.population_size):
            # Criar genes aleatórios
            genes = [
                InvestigationGene(
                    focus_area=area,
                    weight=random.uniform(0.3, 1.0),
                    analysis_depth=random.randint(2, 5),
                    correlation_threshold=random.uniform(0.5, 0.9)
                )
                for area in focus_areas
            ]
            
            agent = SherlockAgent(
                agent_id=f"sherlock_{i:04d}",
                genes=genes,
                specialization=random.choice(specializations)
            )
            
            self.population.append(agent)
    
    def evolve(self, investigation_results: List[Dict[str, Any]]):
        """
        Evolui a população baseado nos resultados das investigações
        """
        # Calcular fitness de cada agente
        for agent, result in zip(self.population, investigation_results):
            agent.calculate_fitness(result)
        
        # Ordenar por fitness
        self.population.sort(key=lambda a: a.fitness_score, reverse=True)
        
        # Melhor agente da geração
        self.best_agent = self.population[0]
        
        # Registrar histórico
        self.evolution_history.append({
            "generation": self.generation,
            "best_fitness": self.best_agent.fitness_score,
            "avg_fitness": np.mean([a.fitness_score for a in self.population]),
            "best_agent_id": self.best_agent.agent_id
        })
        
        # Seleção: manter top 50%
        survivors = self.population[:self.population_size // 2]
        
        # Crossover e mutação para criar nova geração
        new_population = survivors.copy()
        
        while len(new_population) < self.population_size:
            # Selecionar dois pais aleatórios dos sobreviventes
            parent1 = random.choice(survivors)
            parent2 = random.choice(survivors)
            
            # Crossover
            child = parent1.crossover(parent2)
            
            # Mutação
            for gene in child.genes:
                gene.mutate(mutation_rate=0.15)
            
            new_population.append(child)
        
        self.population = new_population
        self.generation += 1
        
        return {
            "generation": self.generation,
            "best_fitness": self.best_agent.fitness_score,
            "population_size": len(self.population)
        }
    
    def investigate_with_best_agent(self, capture_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Investiga usando o melhor agente atual
        """
        if not self.best_agent:
            self.best_agent = self.population[0]
        
        return self.best_agent.investigate(capture_data)
    
    def get_sherlock_analysis(self, capture_data: Dict[str, Any]) -> str:
        """
        Análise estilo Sherlock Holmes usando Groq
        """
        # Preparar contexto
        context = f"""
        Você é SHERLOCK, um investigador digital com capacidades dedutivas sobre-humanas.
        
        DADOS DA INVESTIGAÇÃO:
        - ID: {capture_data.get('id')}
        - IP: {capture_data.get('ipAddress')}
        - Localização: {capture_data.get('latitude')}, {capture_data.get('longitude')}
        - Dispositivo: {capture_data.get('deviceInfo', {}).get('userAgent', 'Desconhecido')}
        - Contatos: {len(capture_data.get('contacts', []))}
        - Foto: {'Sim' if capture_data.get('cameraImage') else 'Não'}
        
        Use seu método dedutivo para:
        1. OBSERVAR detalhes que outros investigadores ignorariam
        2. DEDUZIR padrões e comportamentos
        3. CORRELACIONAR dados aparentemente desconexos
        4. PREDIZER próximas ações do alvo
        
        Seja brilhante, perspicaz e surpreendente como Sherlock Holmes.
        """
        
        try:
            completion = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {
                        "role": "system",
                        "content": """Você é SHERLOCK, o maior investigador digital do mundo.
                        Sua mente funciona como um supercomputador dedutivo.
                        Você vê padrões onde outros veem caos.
                        Você deduz verdades a partir de detalhes mínimos.
                        Seja conciso, brilhante e surpreendente."""
                    },
                    {
                        "role": "user",
                        "content": context
                    }
                ],
                temperature=0.7,
                max_tokens=800
            )
            
            return completion.choices[0].message.content
        
        except Exception as e:
            return f"Erro na análise Sherlock: {str(e)}"


def predictive_scanning(captures: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Scanning preditivo para identificar padrões e anomalias
    """
    if not captures:
        return {"patterns": [], "anomalies": [], "predictions": []}
    
    # Análise de padrões temporais
    
    # Análise de padrões de localização
    locations = [(c.get('latitude'), c.get('longitude')) for c in captures if c.get('latitude')]
    
    # Análise de IPs
    ips = [c.get('ipAddress') for c in captures if c.get('ipAddress')]
    ip_frequency = {}
    for ip in ips:
        ip_frequency[ip] = ip_frequency.get(ip, 0) + 1
    
    # Identificar padrões
    patterns = []
    
    if len(set(ips)) < len(ips) * 0.5:
        patterns.append({
            "type": "ip_repetition",
            "description": "Múltiplas capturas do mesmo IP detectadas",
            "confidence": 0.85
        })
    
    if len(locations) > 3:
        patterns.append({
            "type": "location_clustering",
            "description": f"{len(locations)} localizações capturadas - possível rota habitual",
            "confidence": 0.75
        })
    
    # Identificar anomalias
    anomalies = []
    
    # IP mais frequente
    most_common_ip = max(ip_frequency.items(), key=lambda x: x[1]) if ip_frequency else None
    if most_common_ip and most_common_ip[1] > len(captures) * 0.7:
        anomalies.append({
            "type": "high_frequency_ip",
            "description": f"IP {most_common_ip[0]} aparece em {most_common_ip[1]} capturas",
            "severity": "medium"
        })
    
    # Predições
    predictions = []
    
    if patterns:
        predictions.append({
            "prediction": "Alvo possui rotina estabelecida",
            "probability": 0.78,
            "recommendation": "Monitorar horários e locais frequentes"
        })
    
    return {
        "patterns": patterns,
        "anomalies": anomalies,
        "predictions": predictions,
        "total_captures_analyzed": len(captures)
    }


if __name__ == "__main__":
    print("🔍 SISTEMA SHERLOCK - Agentes Evolutivos")
    print("=" * 60)
    
    # Criar sistema evolutivo
    sherlock_system = SherlockEvolutionarySystem(population_size=10)
    
    print(f"\n✅ População inicial: {len(sherlock_system.population)} agentes")
    print(f"🧬 Geração: {sherlock_system.generation}")
    
    # Dados de teste
    test_capture = {
        "id": 12345,
        "ipAddress": "177.37.186.121",
        "latitude": -4.9667,
        "longitude": -39.0167,
        "deviceInfo": {"userAgent": "Android 12"},
        "contacts": [{"name": "João", "phone": "85999999999"}]
    }
    
    print("\n🔎 Análise Sherlock:")
    analysis = sherlock_system.get_sherlock_analysis(test_capture)
    print(analysis)
    
    print("\n✅ Sistema Sherlock pronto!")
