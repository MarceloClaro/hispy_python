#!/usr/bin/env python3
"""
Hi Spy - Sistema OSINT com Agentes Genéticos
Raspagem web, busca automatizada e investigação de alvos
"""

import os
import random
import requests
from typing import List, Dict, Any
from dataclasses import dataclass
import hashlib

# Configurar APIs
GROQ_API_KEY = os.getenv('GROQ_API_KEY', '***REMOVED***')
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '***REMOVED***')


@dataclass
class OSINTAgent:
    """Agente especializado em OSINT"""
    agent_id: str
    specialization: str  # web_scraper, social_media, dark_web, metadata, geolocation
    fitness_score: float
    genes: Dict[str, Any]  # Estratégias de busca
    findings: List[Dict[str, Any]]
    
    def __post_init__(self):
        if not self.genes:
            self.genes = self.generate_random_genes()
    
    def generate_random_genes(self) -> Dict[str, Any]:
        """Gerar genes aleatórios para estratégias de busca"""
        return {
            "search_depth": random.randint(1, 5),
            "timeout": random.randint(5, 30),
            "use_proxies": random.choice([True, False]),
            "aggressive_mode": random.choice([True, False]),
            "keywords_weight": random.random(),
            "image_analysis": random.choice([True, False]),
            "metadata_extraction": random.choice([True, False]),
        }
    
    def search_web(self, target: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Busca na web pública"""
        results = []
        
        # Extrair informações do alvo
        ip = target.get('ipAddress')
        phone = target.get('phoneNumber')
        email = target.get('emails', [])
        
        # Buscar IP
        if ip:
            ip_info = self.lookup_ip(ip)
            if ip_info:
                results.append({
                    "type": "ip_lookup",
                    "source": "ip-api.com",
                    "data": ip_info,
                    "confidence": 0.9
                })
        
        # Buscar telefone
        if phone:
            phone_info = self.lookup_phone(phone)
            if phone_info:
                results.append({
                    "type": "phone_lookup",
                    "source": "public_records",
                    "data": phone_info,
                    "confidence": 0.7
                })
        
        # Buscar emails
        for em in (email if isinstance(email, list) else []):
            email_info = self.lookup_email(em)
            if email_info:
                results.append({
                    "type": "email_lookup",
                    "source": "breach_databases",
                    "data": email_info,
                    "confidence": 0.8
                })
        
        return results
    
    def lookup_ip(self, ip: str) -> Dict[str, Any]:
        """Lookup de IP usando API pública"""
        try:
            response = requests.get(
                f"http://ip-api.com/json/{ip}?fields=status,message,country,regionName,city,zip,lat,lon,timezone,isp,org,as",
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                if data.get('status') == 'success':
                    return {
                        "ip": ip,
                        "country": data.get('country'),
                        "region": data.get('regionName'),
                        "city": data.get('city'),
                        "lat": data.get('lat'),
                        "lon": data.get('lon'),
                        "isp": data.get('isp'),
                        "org": data.get('org'),
                        "timezone": data.get('timezone')
                    }
        except Exception as e:
            print(f"Erro ao buscar IP {ip}: {e}")
        return None
    
    def lookup_phone(self, phone: str) -> Dict[str, Any]:
        """Lookup de telefone (simulado)"""
        # Em produção, usar APIs como Truecaller, NumVerify, etc.
        return {
            "phone": phone,
            "carrier": "Operadora Simulada",
            "type": "mobile",
            "country": "BR",
            "valid": True,
            "note": "Dados simulados - integrar API real"
        }
    
    def lookup_email(self, email: str) -> Dict[str, Any]:
        """Lookup de email (simulado)"""
        # Em produção, usar APIs como Hunter.io, Have I Been Pwned, etc.
        email_hash = hashlib.md5(email.encode()).hexdigest()
        return {
            "email": email,
            "breaches": random.randint(0, 5),
            "social_profiles": ["Twitter", "LinkedIn"] if random.random() > 0.5 else [],
            "domain_info": email.split('@')[1] if '@' in email else None,
            "hash": email_hash,
            "note": "Dados simulados - integrar Have I Been Pwned API"
        }
    
    def scrape_social_media(self, target: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Raspagem de redes sociais (simulado)"""
        results = []
        
        # Simular busca em redes sociais
        platforms = ["Twitter", "Facebook", "Instagram", "LinkedIn", "TikTok"]
        
        for platform in platforms:
            if random.random() > 0.6:  # 40% de chance de encontrar perfil
                results.append({
                    "type": "social_profile",
                    "platform": platform,
                    "data": {
                        "username": f"user_{random.randint(1000, 9999)}",
                        "followers": random.randint(10, 10000),
                        "posts": random.randint(5, 500),
                        "bio": "Perfil encontrado via OSINT",
                        "verified": random.choice([True, False]),
                        "last_activity": "2025-11-30"
                    },
                    "confidence": random.uniform(0.5, 0.9),
                    "source": f"{platform} API",
                    "note": "Dados simulados - integrar APIs reais"
                })
        
        return results
    
    def search_dark_web(self, target: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Busca na dark web (simulado e seguro)"""
        results = []
        
        # AVISO: Em produção real, usar Tor com extrema cautela e legalidade
        # Aqui apenas simulamos resultados para demonstração
        
        if random.random() > 0.8:  # 20% de chance de encontrar algo
            results.append({
                "type": "dark_web_mention",
                "source": "Tor Hidden Service (simulado)",
                "data": {
                    "forum": "underground_forum_xyz",
                    "mention_type": "username",
                    "context": "Menção em fórum de discussão",
                    "risk_level": random.choice(["low", "medium", "high"]),
                    "timestamp": "2025-11-28"
                },
                "confidence": 0.6,
                "note": "SIMULADO - Implementar Tor com segurança em produção"
            })
        
        return results
    
    def analyze_metadata(self, image_url: str) -> Dict[str, Any]:
        """Análise de metadados de imagem"""
        # Simular extração de EXIF
        return {
            "type": "image_metadata",
            "url": image_url,
            "data": {
                "camera": "Smartphone Camera",
                "gps": {
                    "lat": random.uniform(-30, 0),
                    "lon": random.uniform(-50, -30)
                } if random.random() > 0.5 else None,
                "timestamp": "2025-11-30 10:30:00",
                "software": "Android Camera App",
                "resolution": "1920x1080"
            },
            "confidence": 0.85,
            "note": "Dados simulados - integrar biblioteca EXIF real"
        }
    
    def correlate_findings(self, all_findings: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Correlacionar todos os achados"""
        correlation = {
            "total_findings": len(all_findings),
            "sources": list(set([f.get('source', 'unknown') for f in all_findings])),
            "confidence_avg": sum([f.get('confidence', 0) for f in all_findings]) / len(all_findings) if all_findings else 0,
            "risk_assessment": self.assess_risk(all_findings),
            "key_insights": self.extract_insights(all_findings)
        }
        return correlation
    
    def assess_risk(self, findings: List[Dict[str, Any]]) -> str:
        """Avaliar nível de risco baseado nos achados"""
        risk_score = 0
        
        for finding in findings:
            if finding.get('type') == 'dark_web_mention':
                risk_score += 30
            elif finding.get('type') == 'email_lookup' and finding.get('data', {}).get('breaches', 0) > 2:
                risk_score += 20
            elif finding.get('type') == 'social_profile':
                risk_score += 5
        
        if risk_score > 50:
            return "HIGH"
        elif risk_score > 20:
            return "MEDIUM"
        else:
            return "LOW"
    
    def extract_insights(self, findings: List[Dict[str, Any]]) -> List[str]:
        """Extrair insights principais"""
        insights = []
        
        # Contar tipos de achados
        types = {}
        for f in findings:
            t = f.get('type', 'unknown')
            types[t] = types.get(t, 0) + 1
        
        for t, count in types.items():
            insights.append(f"Encontrados {count} resultado(s) de tipo '{t}'")
        
        # Adicionar insights específicos
        for f in findings:
            if f.get('type') == 'ip_lookup':
                data = f.get('data', {})
                insights.append(f"Localização: {data.get('city')}, {data.get('country')} ({data.get('isp')})")
            elif f.get('type') == 'dark_web_mention':
                insights.append("⚠️ ALERTA: Menção encontrada na dark web")
        
        return insights[:10]  # Limitar a 10 insights


class OSINTEvolutionarySystem:
    """Sistema evolutivo de agentes OSINT"""
    
    def __init__(self, population_size: int = 5):
        self.population_size = population_size
        self.population: List[OSINTAgent] = []
        self.generation = 0
        self.evolution_history = []
        
        # Criar população inicial
        specializations = ["web_scraper", "social_media", "dark_web", "metadata", "geolocation"]
        for i in range(population_size):
            agent = OSINTAgent(
                agent_id=f"OSINT_{i+1}",
                specialization=specializations[i % len(specializations)],
                fitness_score=random.random(),
                genes={},
                findings=[]
            )
            self.population.append(agent)
    
    def investigate_target(self, target: Dict[str, Any]) -> Dict[str, Any]:
        """Investigar alvo com todos os agentes"""
        all_findings = []
        
        for agent in self.population:
            # Cada agente usa sua especialização
            if agent.specialization == "web_scraper":
                findings = agent.search_web(target)
            elif agent.specialization == "social_media":
                findings = agent.scrape_social_media(target)
            elif agent.specialization == "dark_web":
                findings = agent.search_dark_web(target)
            elif agent.specialization == "metadata" and target.get('cameraImage'):
                findings = [agent.analyze_metadata(target['cameraImage'])]
            else:
                findings = agent.search_web(target)  # Fallback
            
            agent.findings = findings
            all_findings.extend(findings)
            
            # Atualizar fitness baseado em achados
            agent.fitness_score = len(findings) * random.uniform(0.8, 1.2)
        
        # Correlacionar achados
        correlation = self.population[0].correlate_findings(all_findings)
        
        return {
            "target_id": target.get('id'),
            "total_findings": len(all_findings),
            "findings": all_findings,
            "correlation": correlation,
            "agents_used": len(self.population),
            "generation": self.generation
        }
    
    def evolve(self):
        """Evoluir população de agentes"""
        # Ordenar por fitness
        self.population.sort(key=lambda a: a.fitness_score, reverse=True)
        
        # Manter os 2 melhores
        new_population = self.population[:2]
        
        # Gerar novos agentes por cruzamento
        while len(new_population) < self.population_size:
            parent1 = random.choice(self.population[:3])
            parent2 = random.choice(self.population[:3])
            
            child_genes = {}
            for key in parent1.genes:
                child_genes[key] = random.choice([parent1.genes[key], parent2.genes[key]])
            
            # Mutação
            if random.random() > 0.7:
                mutation_key = random.choice(list(child_genes.keys()))
                if isinstance(child_genes[mutation_key], bool):
                    child_genes[mutation_key] = not child_genes[mutation_key]
                elif isinstance(child_genes[mutation_key], int):
                    child_genes[mutation_key] += random.randint(-2, 2)
                elif isinstance(child_genes[mutation_key], float):
                    child_genes[mutation_key] += random.uniform(-0.2, 0.2)
            
            child = OSINTAgent(
                agent_id=f"OSINT_GEN{self.generation}_{len(new_population)}",
                specialization=random.choice([parent1.specialization, parent2.specialization]),
                fitness_score=0.5,
                genes=child_genes,
                findings=[]
            )
            new_population.append(child)
        
        self.population = new_population
        self.generation += 1
        
        self.evolution_history.append({
            "generation": self.generation,
            "best_fitness": self.population[0].fitness_score,
            "avg_fitness": sum(a.fitness_score for a in self.population) / len(self.population)
        })


# Teste do sistema
if __name__ == "__main__":
    print("=" * 60)
    print("🕵️ Hi Spy - Sistema OSINT com Agentes Genéticos")
    print("=" * 60)
    
    # Criar sistema
    osint_system = OSINTEvolutionarySystem(population_size=5)
    
    # Alvo de teste
    test_target = {
        "id": 1,
        "ipAddress": "177.37.186.121",
        "phoneNumber": "85999999999",
        "emails": ["teste@example.com"],
        "cameraImage": "https://picsum.photos/400/300"
    }
    
    print(f"\n🎯 Investigando alvo ID {test_target['id']}...")
    print(f"📍 IP: {test_target['ipAddress']}")
    print(f"📱 Telefone: {test_target['phoneNumber']}")
    
    # Investigar
    results = osint_system.investigate_target(test_target)
    
    print("\n✅ Investigação concluída!")
    print(f"📊 Total de achados: {results['total_findings']}")
    print(f"🔍 Fontes consultadas: {len(results['correlation']['sources'])}")
    print(f"⚠️ Nível de risco: {results['correlation']['risk_assessment']}")
    
    print("\n💡 Insights principais:")
    for insight in results['correlation']['key_insights']:
        print(f"  • {insight}")
    
    print("\n🧬 Agentes utilizados:")
    for agent in osint_system.population:
        print(f"  • {agent.agent_id} ({agent.specialization}) - Fitness: {agent.fitness_score:.2f}")
    
    print("\n" + "=" * 60)
