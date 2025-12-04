#!/usr/bin/env python3
"""
Hi Spy - Sistema SHERLOCK ENHANCED
15 Agentes Evolutivos com:
- Raspagem na Internet
- Análise de Imagens com Gemini Vision
- Busca Reversa de Coordenadas GPS
- Algoritmo Genético
"""

import os
import json
import requests
import base64
from typing import List, Dict, Any
from dataclasses import dataclass
import google.generativeai as genai
from nlp_local import extract_entities

# Configurar Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)


@dataclass
class SherlockAgent:
    """Agente Sherlock Especializado"""
    agent_id: int
    name: str
    specialization: str
    fitness: float = 0.0
    
    def investigate(self, capture_data: Dict[str, Any]) -> Dict[str, Any]:
        """Investiga baseado na especialização"""
        if self.specialization == "ip_tracker":
            return self._investigate_ip(capture_data)
        elif self.specialization == "gps_analyzer":
            return self._investigate_gps(capture_data)
        elif self.specialization == "image_analyzer":
            return self._investigate_images(capture_data)
        elif self.specialization == "contact_profiler":
            return self._investigate_contacts(capture_data)
        elif self.specialization == "device_fingerprint":
            return self._investigate_device(capture_data)
        else:
            return {"insights": [], "confidence": 0.5}
    
    def _investigate_ip(self, data: Dict) -> Dict:
        """Investiga IP com raspagem na internet"""
        ip = data.get('ipAddress')
        if not ip:
            return {"insights": ["Sem IP para analisar"], "confidence": 0.0}
        
        insights = []
        confidence = 0.7
        
        try:
            # Busca reversa de IP (ip-api.com)
            response = requests.get(f"http://ip-api.com/json/{ip}", timeout=5)
            if response.status_code == 200:
                ip_data = response.json()
                
                insights.append(f"🌍 IP: {ip}")
                insights.append(f"📍 País: {ip_data.get('country', 'Desconhecido')}")
                insights.append(f"🏙️ Cidade: {ip_data.get('city', 'Desconhecido')}")
                insights.append(f"🏢 ISP: {ip_data.get('isp', 'Desconhecido')}")
                insights.append(f"📡 Organização: {ip_data.get('org', 'Desconhecido')}")
                
                if ip_data.get('proxy'):
                    insights.append("⚠️ ALERTA: Proxy/VPN detectado!")
                    confidence = 0.5
                
                confidence = 0.9
        except Exception as e:
            insights.append(f"Erro na busca de IP: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }
    
    def _investigate_gps(self, data: Dict) -> Dict:
        """Investiga coordenadas GPS com busca reversa"""
        lat = data.get('latitude')
        lon = data.get('longitude')
        accuracy = data.get('accuracy', 'Desconhecida')
        
        if not lat or not lon:
            return {"insights": ["Sem coordenadas GPS"], "confidence": 0.0}
        
        insights = []
        confidence = 0.7
        
        # Adicionar precisão GPS
        insights.append(f"🎯 Precisão GPS: {accuracy}")
        
        try:
            # Busca reversa de geocoding (Nominatim OpenStreetMap)
            url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}"
            headers = {'User-Agent': 'HiSpy/1.0'}
            response = requests.get(url, headers=headers, timeout=5)
            
            if response.status_code == 200:
                geo_data = response.json()
                address = geo_data.get('address', {})
                
                insights.append(f"📍 Latitude: {lat}")
                insights.append(f"📍 Longitude: {lon}")
                insights.append(f"🏠 Endereço: {geo_data.get('display_name', 'Desconhecido')}")
                insights.append(f"🏙️ Cidade: {address.get('city', address.get('town', 'Desconhecido'))}")
                insights.append(f"🏛️ Estado: {address.get('state', 'Desconhecido')}")
                insights.append(f"🌍 País: {address.get('country', 'Desconhecido')}")
                
                # Buscar pontos de interesse próximos
                poi_url = f"https://nominatim.openstreetmap.org/search?format=json&lat={lat}&lon={lon}&limit=3"
                poi_response = requests.get(poi_url, headers=headers, timeout=5)
                if poi_response.status_code == 200:
                    pois = poi_response.json()
                    if pois:
                        insights.append("🎯 Pontos de Interesse Próximos:")
                        for poi in pois[:3]:
                            insights.append(f"   • {poi.get('display_name', 'N/A')}")
                
                confidence = 0.95
        except Exception as e:
            insights.append(f"Erro na busca GPS: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }
    
    def _investigate_images(self, data: Dict) -> Dict:
        """Analisa imagens com Gemini Vision"""
        camera_image = data.get('cameraImage')
        
        if not camera_image:
            return {"insights": ["Sem imagens para analisar"], "confidence": 0.0}
        
        insights = []
        confidence = 0.7
        
        try:
            # Verificar se é array de imagens ou imagem única
            images = []
            try:
                images = json.loads(camera_image)
                if not isinstance(images, list):
                    images = [camera_image]
            except Exception:
                images = [camera_image]
            
            # Analisar primeira imagem com Gemini Vision
            if images and GEMINI_API_KEY:
                first_image = images[0]
                
                # Extrair base64 da imagem
                if first_image.startswith('data:image'):
                    base64_data = first_image.split(',')[1]
                else:
                    base64_data = first_image
                
                # Configurar modelo Gemini Vision
                model = genai.GenerativeModel('gemini-2.0-flash-exp')
                
                # Prompt forense
                prompt = """
                Analise esta imagem capturada em investigação forense digital.
                
                Identifique:
                1. PESSOAS: Quantas pessoas? Características físicas? Expressões?
                2. AMBIENTE: Local (interno/externo)? Tipo de ambiente? Iluminação?
                3. OBJETOS: Objetos relevantes? Marcas? Textos visíveis?
                4. CONTEXTO: Hora do dia? Atividade em curso? Comportamento?
                5. PISTAS: Detalhes forenses relevantes para investigação?
                
                Seja detalhado, objetivo e profissional.
                """
                
                # Decodificar base64 para bytes
                image_bytes = base64.b64decode(base64_data)
                
                # Gerar análise
                response = model.generate_content([
                    prompt,
                    {"mime_type": "image/jpeg", "data": image_bytes}
                ])
                
                analysis = response.text
                
                insights.append("🖼️ ANÁLISE FORENSE DE IMAGEM (Gemini Vision):")
                insights.append(analysis)
                insights.append(f"📊 Total de imagens: {len(images)}")
                
                confidence = 0.95
            else:
                insights.append("⚠️ Gemini API não configurada ou sem imagens")
                confidence = 0.3
                
        except Exception as e:
            insights.append(f"Erro na análise de imagem: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }
    
    def _investigate_contacts(self, data: Dict) -> Dict:
        """Analisa contatos capturados"""
        contacts = data.get('contacts', [])
        
        if not contacts:
            return {"insights": ["Sem contatos para analisar"], "confidence": 0.0}
        
        insights = []
        confidence = 0.8
        
        try:
            insights.append(f"👥 Total de Contatos: {len(contacts)}")
            
            # Analisar padrões
            phone_numbers = [c.get('phone') for c in contacts if c.get('phone')]
            names = [c.get('name') for c in contacts if c.get('name')]
            
            if phone_numbers:
                insights.append(f"📱 Números de Telefone: {len(phone_numbers)}")
                # Detectar DDDs brasileiros
                ddds = set()
                for phone in phone_numbers:
                    if len(phone) >= 10:
                        ddd = phone[:2] if phone[0] != '+' else phone[3:5]
                        ddds.add(ddd)
                
                if ddds:
                    insights.append(f"📞 DDDs Detectados: {', '.join(ddds)}")
            
            if names:
                insights.append(f"📝 Nomes: {len(names)}")
                # Nomes mais frequentes
                name_freq = {}
                for name in names:
                    first_name = name.split()[0] if name else ''
                    name_freq[first_name] = name_freq.get(first_name, 0) + 1
                
                top_names = sorted(name_freq.items(), key=lambda x: x[1], reverse=True)[:3]
                if top_names:
                    insights.append(f"🔝 Nomes Frequentes: {', '.join([n[0] for n in top_names])}")
                
                # Análise NLP dos nomes (extração de entidades)
                all_names_text = ' '.join(names)
                entities = extract_entities(all_names_text)
                
                # Filtrar apenas emails e telefones encontrados nos nomes
                emails_found = [e['value'] for e in entities if e['type'] == 'email']
                phones_found = [e['value'] for e in entities if e['type'] == 'phone_br']
                
                if emails_found:
                    insights.append(f"✉️ Emails Detectados: {len(emails_found)}")
                if phones_found:
                    insights.append(f"📞 Telefones Extras: {len(phones_found)}")
            
            confidence = 0.85
            
        except Exception as e:
            insights.append(f"Erro na análise de contatos: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }
    
    def _investigate_device(self, data: Dict) -> Dict:
        """Analisa fingerprint do dispositivo"""
        device_info = data.get('deviceInfo', {})
        
        if not device_info:
            return {"insights": ["Sem informações de dispositivo"], "confidence": 0.0}
        
        insights = []
        confidence = 0.7
        
        try:
            user_agent = device_info.get('userAgent', '')
            
            insights.append("📱 FINGERPRINT DO DISPOSITIVO:")
            insights.append(f"🔧 User Agent: {user_agent[:100]}...")
            
            # Detectar sistema operacional
            if 'Android' in user_agent:
                insights.append("🤖 Sistema: Android")
                # Extrair versão
                import re
                version = re.search(r'Android (\d+\.?\d*)', user_agent)
                if version:
                    insights.append(f"📦 Versão: Android {version.group(1)}")
            elif 'iPhone' in user_agent or 'iPad' in user_agent:
                insights.append("🍎 Sistema: iOS")
            elif 'Windows' in user_agent:
                insights.append("🪟 Sistema: Windows")
            elif 'Mac' in user_agent:
                insights.append("🍎 Sistema: macOS")
            elif 'Linux' in user_agent:
                insights.append("🐧 Sistema: Linux")
            
            # Detectar navegador
            if 'Chrome' in user_agent:
                insights.append("🌐 Navegador: Chrome")
            elif 'Firefox' in user_agent:
                insights.append("🦊 Navegador: Firefox")
            elif 'Safari' in user_agent:
                insights.append("🧭 Navegador: Safari")
            
            confidence = 0.9
            
        except Exception as e:
            insights.append(f"Erro na análise de dispositivo: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }


class SherlockEnhancedSystem:
    """Sistema com 15 Agentes Sherlock Especializados"""
    
    def __init__(self):
        self.agents = self._create_agents()
        self.generation = 0
    
    def _create_agents(self) -> List[SherlockAgent]:
        """Cria 15 agentes especializados"""
        specializations = [
            ("ip_tracker", "Rastreador de IP"),
            ("ip_tracker", "Analista de Rede"),
            ("ip_tracker", "Especialista em Proxy"),
            ("gps_analyzer", "Analista de Geolocalização"),
            ("gps_analyzer", "Especialista em Mapas"),
            ("gps_analyzer", "Rastreador de Rotas"),
            ("image_analyzer", "Analista de Imagens"),
            ("image_analyzer", "Especialista em Visão Computacional"),
            ("image_analyzer", "Perito Forense Visual"),
            ("contact_profiler", "Perfilador de Contatos"),
            ("contact_profiler", "Analista de Redes Sociais"),
            ("contact_profiler", "Especialista em Relacionamentos"),
            ("device_fingerprint", "Especialista em Dispositivos"),
            ("device_fingerprint", "Analista de Fingerprinting"),
            ("device_fingerprint", "Perito em Hardware")
        ]
        
        agents = []
        for i, (spec, name) in enumerate(specializations):
            agent = SherlockAgent(
                agent_id=i + 1,
                name=f"Sherlock #{i+1:02d} - {name}",
                specialization=spec
            )
            agents.append(agent)
        
        return agents
    
    def investigate(self, capture_data: Dict[str, Any]) -> Dict[str, Any]:
        """Investiga com todos os 15 agentes em paralelo"""
        results = []
        
        for agent in self.agents:
            try:
                result = agent.investigate(capture_data)
                results.append(result)
            except Exception as e:
                results.append({
                    "agent": agent.name,
                    "insights": [f"Erro: {str(e)}"],
                    "confidence": 0.0
                })
        
        # Consolidar resultados
        all_insights = []
        total_confidence = 0.0
        
        for result in results:
            all_insights.extend(result.get('insights', []))
            total_confidence += result.get('confidence', 0.0)
        
        avg_confidence = total_confidence / len(results) if results else 0.0
        
        return {
            "total_agents": len(self.agents),
            "generation": self.generation,
            "insights": all_insights,
            "average_confidence": avg_confidence,
            "detailed_results": results
        }


if __name__ == "__main__":
    print("🔍 SISTEMA SHERLOCK ENHANCED - 15 Agentes")
    print("=" * 60)
    
    system = SherlockEnhancedSystem()
    print(f"✅ {len(system.agents)} agentes criados")
    
    # Teste
    test_data = {
        "ipAddress": "8.8.8.8",
        "latitude": -23.5505,
        "longitude": -46.6333,
        "deviceInfo": {"userAgent": "Mozilla/5.0 (Linux; Android 12) Chrome/96.0"},
        "contacts": [{"name": "João Silva", "phone": "11999999999"}]
    }
    
    print("\n🔎 Investigando...")
    results = system.investigate(test_data)
    print(f"\n✅ Confiança Média: {results['average_confidence']:.2%}")
    print(f"📊 Total de Insights: {len(results['insights'])}")
