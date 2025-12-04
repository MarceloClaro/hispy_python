#!/usr/bin/env python3
"""
Hi Spy - Análise Forense de Imagens com Gemini Vision
Descrição detalhada e análise de fotos capturadas
"""

import os
import requests
from typing import Dict, Any, Optional
import google.generativeai as genai

# Configurar Gemini
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '***REMOVED***')
genai.configure(api_key=GEMINI_API_KEY)


class ForensicVisionAnalyzer:
    """Analisador forense de imagens usando Gemini Vision"""
    
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-2.5-flash')
    
    def download_image(self, url: str) -> Optional[bytes]:
        """Baixar imagem da URL"""
        try:
            response = requests.get(url, timeout=10)
            if response.status_code == 200:
                return response.content
            return None
        except Exception as e:
            print(f"Erro ao baixar imagem: {e}")
            return None
    
    def analyze_image_forensic(self, image_url: str) -> Dict[str, Any]:
        """
        Análise forense completa de uma imagem
        
        Returns:
            Dict com descrição detalhada, objetos identificados, pessoas,
            localização estimada, contexto, evidências forenses
        """
        try:
            # Baixar imagem
            image_data = self.download_image(image_url)
            if not image_data:
                return {
                    "success": False,
                    "error": "Não foi possível baixar a imagem"
                }
            
            # Prompt forense detalhado
            forensic_prompt = """
Você é um analista forense especializado em análise de imagens. 
Analise esta imagem de forma EXTREMAMENTE DETALHADA e forneça:

1. DESCRIÇÃO GERAL (2-3 parágrafos):
   - O que você vê na imagem?
   - Qual é o contexto/cenário?
   - Qual é o ambiente (interno/externo, urbano/rural)?

2. PESSOAS IDENTIFICADAS:
   - Quantas pessoas aparecem?
   - Descrição física (idade aproximada, gênero, etnia, altura estimada)
   - Roupas e acessórios
   - Expressões faciais e linguagem corporal
   - Posição na imagem

3. OBJETOS E ITENS RELEVANTES:
   - Liste TODOS os objetos visíveis
   - Marcas, logos, textos legíveis
   - Dispositivos eletrônicos
   - Veículos (placas, modelos, cores)
   - Documentos ou papéis visíveis

4. LOCALIZAÇÃO E AMBIENTE:
   - Tipo de local (residência, escritório, rua, etc.)
   - Características arquitetônicas
   - Vegetação ou paisagem
   - Condições climáticas visíveis
   - Horário estimado (dia/noite, luz solar)

5. EVIDÊNCIAS FORENSES:
   - Metadados visíveis (relógios, calendários, jornais)
   - Reflexos em superfícies (espelhos, vidros)
   - Sombras e iluminação
   - Qualidade da imagem (resolução, nitidez)
   - Sinais de edição ou manipulação

6. ANÁLISE DE RISCO E SEGURANÇA:
   - Informações sensíveis expostas
   - Vulnerabilidades de segurança visíveis
   - Itens de valor
   - Possíveis ameaças

7. CONCLUSÃO FORENSE:
   - Resumo dos achados mais importantes
   - Nível de confiança da análise (0-100%)
   - Recomendações para investigação adicional

Seja MINUCIOSO e OBJETIVO. Descreva TUDO que você vê, mesmo detalhes pequenos.
"""
            
            # Enviar para Gemini Vision
            response = self.model.generate_content([
                forensic_prompt,
                {"mime_type": "image/jpeg", "data": image_data}
            ])
            
            analysis_text = response.text
            
            # Extrair métricas
            confidence = self._extract_confidence(analysis_text)
            risk_level = self._extract_risk_level(analysis_text)
            
            return {
                "success": True,
                "image_url": image_url,
                "forensic_analysis": analysis_text,
                "confidence": confidence,
                "risk_level": risk_level,
                "analyzer": "Gemini Vision 1.5 Flash",
                "analysis_type": "Forensic Image Analysis"
            }
        
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "image_url": image_url
            }
    
    def _extract_confidence(self, text: str) -> float:
        """Extrair nível de confiança do texto"""
        # Procurar por percentuais no texto
        import re
        matches = re.findall(r'(\d+)%', text)
        if matches:
            # Pegar o último percentual mencionado
            return float(matches[-1]) / 100.0
        return 0.85  # Default
    
    def _extract_risk_level(self, text: str) -> str:
        """Extrair nível de risco do texto"""
        text_lower = text.lower()
        if 'alto' in text_lower or 'high' in text_lower or 'crítico' in text_lower:
            return "HIGH"
        elif 'médio' in text_lower or 'medium' in text_lower or 'moderado' in text_lower:
            return "MEDIUM"
        else:
            return "LOW"
    
    def analyze_multiple_images(self, image_urls: list) -> list:
        """Analisar múltiplas imagens"""
        results = []
        for url in image_urls:
            result = self.analyze_image_forensic(url)
            results.append(result)
        return results


# Teste
if __name__ == "__main__":
    print("=" * 60)
    print("🔍 Hi Spy - Análise Forense de Imagens")
    print("=" * 60)
    
    analyzer = ForensicVisionAnalyzer()
    
    # Testar com imagem de exemplo
    test_url = "https://picsum.photos/400/300?random=1"
    
    print(f"\n📸 Analisando imagem: {test_url}")
    result = analyzer.analyze_image_forensic(test_url)
    
    if result['success']:
        print("\n✅ Análise concluída!")
        print(f"📊 Confiança: {result['confidence']*100:.1f}%")
        print(f"⚠️ Nível de risco: {result['risk_level']}")
        print("\n📝 Análise Forense:")
        print("-" * 60)
        print(result['forensic_analysis'][:500] + "...")
    else:
        print(f"\n❌ Erro: {result['error']}")
    
    print("\n" + "=" * 60)
