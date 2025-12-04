"""
SMS Profiler Agent - Análise forense de mensagens SMS
Utiliza NLP local para análise de sentimento, detecção de ameaças e extração de entidades
"""

from typing import Dict, List
import sys
import os

# Adicionar diretório pai ao path
sys.path.insert(0, os.path.dirname(__file__))

from nlp_local import analyze_sentiment, extract_entities, detect_threats


class SMSProfilerAgent:
    """Agente especializado em análise forense de mensagens SMS"""
    
    def __init__(self, name: str = "SMS Profiler"):
        self.name = name
        self.confidence_base = 0.80
    
    def analyze_sms_list(self, sms_list: List[Dict]) -> Dict:
        """
        Analisa lista de SMS capturados
        
        Args:
            sms_list: Lista de dicionários com SMS (address, body, date, type)
            
        Returns:
            Dicionário com insights e confiança
        """
        insights = []
        
        try:
            if not sms_list or len(sms_list) == 0:
                return {
                    "agent": self.name,
                    "insights": ["📱 Nenhum SMS capturado"],
                    "confidence": 0.0
                }
            
            total_sms = len(sms_list)
            insights.append(f"📊 Total de SMS: {total_sms}")
            
            # Análise de sentimento geral
            sentiments = {"positive": 0, "negative": 0, "neutral": 0}
            threats_count = 0
            entities_count = {"email": 0, "phone_br": 0, "cpf": 0, "money": 0, "address": 0}
            urgent_count = 0
            
            for sms in sms_list:
                body = sms.get('body', '')
                if not body:
                    continue
                
                # Análise de sentimento
                sentiment_result = analyze_sentiment(body)
                if isinstance(sentiment_result, dict):
                    sentiment = sentiment_result.get('sentiment', 'neutral')
                else:
                    sentiment = sentiment_result
                sentiments[sentiment] += 1
                
                # Detecção de ameaças
                threat_result = detect_threats(body)
                if threat_result.get('has_threats', False):
                    threats_count += len(threat_result.get('threats_found', []))
                
                # Extração de entidades
                entities = extract_entities(body)
                for entity in entities:
                    entity_type = entity.get('type', '')
                    if entity_type in entities_count:
                        entities_count[entity_type] += 1
                
                # Análise de urgência
                urgent_keywords = ['urgente', 'rápido', 'agora', 'imediato', 'emergência', 'socorro']
                if any(kw in body.lower() for kw in urgent_keywords):
                    urgent_count += 1
            
            # Resumo de sentimentos
            if total_sms > 0:
                pos_pct = (sentiments["positive"] / total_sms) * 100
                neg_pct = (sentiments["negative"] / total_sms) * 100
                neu_pct = (sentiments["neutral"] / total_sms) * 100
                
                insights.append(f"😊 Positivos: {sentiments['positive']} ({pos_pct:.1f}%)")
                insights.append(f"😠 Negativos: {sentiments['negative']} ({neg_pct:.1f}%)")
                insights.append(f"😐 Neutros: {sentiments['neutral']} ({neu_pct:.1f}%)")
            
            # Ameaças detectadas
            if threats_count > 0:
                insights.append(f"⚠️ Ameaças Detectadas: {threats_count}")
            
            # Entidades extraídas
            if entities_count['email'] > 0:
                insights.append(f"✉️ Emails encontrados: {entities_count['email']}")
            if entities_count['phone_br'] > 0:
                insights.append(f"📞 Telefones encontrados: {entities_count['phone_br']}")
            if entities_count['cpf'] > 0:
                insights.append(f"🆔 CPFs encontrados: {entities_count['cpf']}")
            if entities_count['money'] > 0:
                insights.append(f"💰 Valores monetários: {entities_count['money']}")
            if entities_count['address'] > 0:
                insights.append(f"📍 Endereços: {entities_count['address']}")
            
            # Mensagens urgentes
            if urgent_count > 0:
                insights.append(f"⏰ Mensagens Urgentes: {urgent_count}")
            
            # Calcular confiança baseado na quantidade de dados
            confidence = min(self.confidence_base + (total_sms * 0.01), 0.95)
            
        except Exception as e:
            insights.append(f"Erro na análise de SMS: {str(e)}")
            confidence = 0.3
        
        return {
            "agent": self.name,
            "insights": insights,
            "confidence": confidence
        }


def test_sms_profiler():
    """Teste do SMS Profiler"""
    agent = SMSProfilerAgent()
    
    # SMS de teste
    test_sms = [
        {
            "address": "+5585999887766",
            "body": "Urgente! Preciso que você transfira R$ 5000 para a conta 12345-6 agora!",
            "date": "2025-12-04 10:30:00",
            "type": "inbox"
        },
        {
            "address": "+5585988776655",
            "body": "Oi, tudo bem? Vamos marcar um café amanhã?",
            "date": "2025-12-04 11:00:00",
            "type": "inbox"
        },
        {
            "address": "+5585977665544",
            "body": "Seu CPF 123.456.789-00 foi bloqueado. Entre em contato imediatamente!",
            "date": "2025-12-04 11:30:00",
            "type": "inbox"
        }
    ]
    
    result = agent.analyze_sms_list(test_sms)
    
    print(f"\n🤖 Agente: {result['agent']}")
    print(f"📊 Confiança: {result['confidence']:.0%}")
    print("\n📋 Insights:")
    for insight in result['insights']:
        print(f"  {insight}")


if __name__ == "__main__":
    test_sms_profiler()
