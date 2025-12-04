#!/usr/bin/env python3
"""
Hi Spy - Sistema de Agentes Investigadores Forenses
Utiliza CrewAI para análise automatizada de dados forenses
"""

import os
import base64
from typing import Dict, List, Any
from crewai import Agent, Task, Crew, Process
from langchain.tools import tool
import google.generativeai as genai
from groq import Groq

# Configurar APIs
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

genai.configure(api_key=GEMINI_API_KEY)
groq_client = Groq(api_key=GROQ_API_KEY)


@tool("Análise de Imagem Forense")
def analyze_image_forensic(image_base64: str) -> str:
    """
    Analisa uma imagem capturada usando Gemini Vision para extrair
    informações forenses detalhadas.
    """
    try:
        # Decodificar base64
        if image_base64.startswith('data:image'):
            image_base64 = image_base64.split(',')[1]
        
        image_data = base64.b64decode(image_base64)
        
        # Usar Gemini Vision para análise
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        
        prompt = """
        Você é um investigador forense digital especializado em análise de imagens.
        Analise esta imagem capturada e forneça:
        
        1. DESCRIÇÃO FÍSICA: Características físicas visíveis da pessoa (idade aparente, gênero, etnia, altura estimada, características faciais)
        2. VESTIMENTA: Roupas, acessórios, joias, tatuagens visíveis
        3. CONTEXTO: Ambiente, objetos ao redor, iluminação, horário aparente
        4. COMPORTAMENTO: Expressão facial, postura, atividade aparente
        5. IDENTIFICADORES: Qualquer elemento que possa ajudar na identificação (marcas, cicatrizes, características únicas)
        6. ANÁLISE FORENSE: Qualquer detalhe suspeito ou relevante para investigação
        
        Seja extremamente detalhado e técnico. Esta é uma análise forense oficial.
        """
        
        response = model.generate_content([prompt, {"mime_type": "image/jpeg", "data": image_data}])
        
        return response.text
    
    except Exception as e:
        return f"Erro na análise de imagem: {str(e)}"


@tool("Análise de Localização GPS")
def analyze_gps_location(latitude: float, longitude: float) -> str:
    """
    Analisa coordenadas GPS e fornece contexto geográfico e padrões de movimento.
    """
    try:
        # Análise básica de localização
        analysis = f"""
        ANÁLISE DE LOCALIZAÇÃO GPS:
        
        Coordenadas: {latitude}, {longitude}
        
        CONTEXTO GEOGRÁFICO:
        - Latitude: {latitude}° ({'Norte' if latitude > 0 else 'Sul'})
        - Longitude: {longitude}° ({'Leste' if longitude > 0 else 'Oeste'})
        
        ANÁLISE FORENSE:
        - Precisão das coordenadas permite triangulação precisa
        - Coordenadas podem ser cruzadas com câmeras de segurança da região
        - Recomenda-se verificar estabelecimentos comerciais próximos
        - Analisar padrões de movimento temporal
        
        PRÓXIMOS PASSOS:
        - Correlacionar com outras capturas GPS do mesmo alvo
        - Identificar locais frequentes (residência, trabalho, lazer)
        - Mapear rotas habituais e horários de deslocamento
        """
        
        return analysis
    
    except Exception as e:
        return f"Erro na análise GPS: {str(e)}"


@tool("Análise de Contatos")
def analyze_contacts(contacts: List[Dict]) -> str:
    """
    Analisa lista de contatos para identificar padrões e relações.
    """
    try:
        if not contacts or len(contacts) == 0:
            return "Nenhum contato disponível para análise."
        
        analysis = f"""
        ANÁLISE DE REDE DE CONTATOS:
        
        Total de contatos: {len(contacts)}
        
        PADRÕES IDENTIFICADOS:
        """
        
        # Análise de padrões de nomes
        names = [c.get('name', '') for c in contacts if c.get('name')]
        phones = [c.get('phone', '') for c in contacts if c.get('phone')]
        
        analysis += f"\n- {len(names)} contatos com nomes registrados"
        analysis += f"\n- {len(phones)} números de telefone coletados"
        
        # Análise de prefixos (DDD)
        ddds = {}
        for phone in phones:
            # Extrair DDD (assumindo formato brasileiro)
            clean_phone = ''.join(filter(str.isdigit, phone))
            if len(clean_phone) >= 2:
                ddd = clean_phone[:2]
                ddds[ddd] = ddds.get(ddd, 0) + 1
        
        if ddds:
            analysis += "\n\nDISTRIBUIÇÃO GEOGRÁFICA (DDD):"
            for ddd, count in sorted(ddds.items(), key=lambda x: x[1], reverse=True):
                analysis += f"\n- DDD {ddd}: {count} contatos"
        
        analysis += """
        
        RECOMENDAÇÕES FORENSES:
        - Cruzar números com bases de dados públicas
        - Identificar contatos frequentes (análise de registros de chamadas)
        - Mapear rede de relacionamentos (grafo social)
        - Verificar números em listas de interesse policial
        """
        
        return analysis
    
    except Exception as e:
        return f"Erro na análise de contatos: {str(e)}"


class ForensicInvestigationCrew:
    """
    Equipe de agentes investigadores forenses usando CrewAI
    """
    
    def __init__(self):
        # Agente Investigador Forense Principal
        self.forensic_analyst = Agent(
            role='Investigador Forense Digital',
            goal='Analisar dados forenses coletados e gerar relatórios detalhados',
            backstory="""Você é um investigador forense digital experiente com 15 anos de 
            experiência em análise de evidências digitais. Especializado em correlação de dados,
            análise comportamental e identificação de padrões criminais.""",
            verbose=True,
            allow_delegation=True,
            tools=[analyze_gps_location, analyze_contacts]
        )
        
        # Agente de Visão Computacional
        self.vision_analyst = Agent(
            role='Analista de Visão Computacional',
            goal='Analisar imagens capturadas e extrair informações forenses',
            backstory="""Você é um especialista em análise forense de imagens com formação
            em visão computacional e reconhecimento facial. Capaz de identificar detalhes
            mínimos que podem ser cruciais para investigações.""",
            verbose=True,
            allow_delegation=False,
            tools=[analyze_image_forensic]
        )
        
        # Agente OSINT
        self.osint_analyst = Agent(
            role='Analista OSINT',
            goal='Correlacionar dados coletados com informações públicas',
            backstory="""Você é um especialista em OSINT (Open Source Intelligence) com
            habilidade em cruzar dados de múltiplas fontes para construir perfis completos
            de alvos investigados.""",
            verbose=True,
            allow_delegation=False
        )
    
    def analyze_capture(self, capture_data: Dict[str, Any]) -> Dict[str, str]:
        """
        Analisa uma captura forense completa usando a equipe de agentes
        """
        
        # Criar tarefas para cada agente
        tasks = []
        
        # Tarefa 1: Análise de Imagem (se disponível)
        if capture_data.get('cameraImage'):
            image_task = Task(
                description="""
                Analise a imagem capturada e forneça um relatório forense detalhado.
                Imagem em base64 disponível.
                """,
                agent=self.vision_analyst,
                expected_output="Relatório detalhado da análise de imagem"
            )
            tasks.append(image_task)
        
        # Tarefa 2: Análise de Localização (se disponível)
        if capture_data.get('latitude') and capture_data.get('longitude'):
            gps_task = Task(
                description=f"""
                Analise as coordenadas GPS: {capture_data['latitude']}, {capture_data['longitude']}
                Forneça contexto geográfico e recomendações forenses.
                """,
                agent=self.forensic_analyst,
                expected_output="Análise de localização GPS"
            )
            tasks.append(gps_task)
        
        # Tarefa 3: Análise de Contatos (se disponível)
        if capture_data.get('contacts'):
            contacts_task = Task(
                description=f"""
                Analise a lista de {len(capture_data['contacts'])} contatos coletados.
                Identifique padrões e relações relevantes para investigação.
                """,
                agent=self.forensic_analyst,
                expected_output="Análise de rede de contatos"
            )
            tasks.append(contacts_task)
        
        # Tarefa 4: Síntese Final OSINT
        synthesis_task = Task(
            description=f"""
            Com base em todas as análises anteriores, crie um PERFIL INVESTIGATIVO COMPLETO
            do alvo. Inclua:
            
            1. RESUMO EXECUTIVO
            2. IDENTIFICAÇÃO FÍSICA (se imagem disponível)
            3. PADRÕES DE LOCALIZAÇÃO
            4. REDE DE RELACIONAMENTOS
            5. AVALIAÇÃO DE RISCO
            6. RECOMENDAÇÕES INVESTIGATIVAS
            
            Dados da captura:
            - ID: {capture_data.get('id')}
            - Data: {capture_data.get('capturedAt')}
            - IP: {capture_data.get('ipAddress')}
            - Dispositivo: {capture_data.get('deviceInfo', {}).get('userAgent', 'Desconhecido')}
            """,
            agent=self.osint_analyst,
            expected_output="Perfil investigativo completo",
            context=tasks if tasks else None
        )
        tasks.append(synthesis_task)
        
        # Criar e executar a crew
        crew = Crew(
            agents=[self.vision_analyst, self.forensic_analyst, self.osint_analyst],
            tasks=tasks,
            process=Process.sequential,
            verbose=True
        )
        
        try:
            result = crew.kickoff()
            
            return {
                "success": True,
                "profile": str(result),
                "capture_id": capture_data.get('id')
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "capture_id": capture_data.get('id')
            }


def generate_investigation_summary(capture_data: Dict[str, Any]) -> str:
    """
    Gera um sumário de investigação usando Groq (rápido e eficiente)
    """
    try:
        # Preparar contexto
        context = f"""
        DADOS DA CAPTURA FORENSE:
        
        ID: {capture_data.get('id')}
        Data/Hora: {capture_data.get('capturedAt')}
        Endereço IP: {capture_data.get('ipAddress')}
        
        Localização GPS: {capture_data.get('latitude')}, {capture_data.get('longitude')}
        Precisão GPS: {capture_data.get('gpsAccuracy')} metros
        
        Dispositivo: {capture_data.get('deviceInfo', {}).get('userAgent', 'Desconhecido')}
        Plataforma: {capture_data.get('deviceInfo', {}).get('platform', 'Desconhecido')}
        
        Foto capturada: {'Sim' if capture_data.get('cameraImage') else 'Não'}
        Contatos coletados: {len(capture_data.get('contacts', []))}
        """
        
        # Usar Groq para gerar sumário
        completion = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": """Você é um investigador forense digital. Analise os dados fornecidos 
                    e crie um SUMÁRIO INVESTIGATIVO conciso e profissional em português brasileiro.
                    
                    Estruture em:
                    1. RESUMO (2-3 linhas)
                    2. DADOS TÉCNICOS
                    3. ANÁLISE PRELIMINAR
                    4. PRÓXIMAS AÇÕES
                    
                    Seja direto e técnico."""
                },
                {
                    "role": "user",
                    "content": context
                }
            ],
            temperature=0.3,
            max_tokens=500
        )
        
        return completion.choices[0].message.content
    
    except Exception as e:
        return f"Erro ao gerar sumário: {str(e)}"


if __name__ == "__main__":
    # Teste básico
    print("🔍 Hi Spy - Sistema de Agentes Investigadores Forenses")
    print("=" * 60)
    
    # Dados de teste
    test_capture = {
        "id": 12345,
        "capturedAt": "2025-11-30T10:00:00Z",
        "ipAddress": "177.37.186.121",
        "latitude": -4.9667,
        "longitude": -39.0167,
        "gpsAccuracy": 10,
        "deviceInfo": {
            "userAgent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36",
            "platform": "Android"
        },
        "contacts": [
            {"name": "João Silva", "phone": "+55 85 98765-4321"},
            {"name": "Maria Santos", "phone": "+55 85 91234-5678"}
        ]
    }
    
    print("\n📊 Gerando sumário investigativo...")
    summary = generate_investigation_summary(test_capture)
    print(summary)
    
    print("\n✅ Sistema de agentes pronto!")
