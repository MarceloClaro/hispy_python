#!/usr/bin/env python3
import requests
import json

# Dados de teste com coordenadas reais do usuário
test_capture = {
    "id": 12345,
    "ipAddress": "177.37.186.121",
    "latitude": -5.1829215,
    "longitude": -40.6545257,
    "accuracy": "44.361000061035156m",
    "deviceInfo": {
        "userAgent": "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.104 Mobile Safari/537.36"
    },
    "contacts": [
        {"name": "João Silva", "phone": "85999999999"},
        {"name": "Maria Santos", "phone": "85988888888"}
    ],
    "cameraImage": None  # Sem imagem para este teste
}

print("🔍 TESTE SHERLOCK ENHANCED - 15 AGENTES")
print("=" * 70)
print(f"📍 Testando com coordenadas: {test_capture['latitude']}, {test_capture['longitude']}")
print(f"🎯 Precisão GPS: {test_capture['accuracy']}")
print(f"🌐 IP: {test_capture['ipAddress']}")
print("\n🚀 Enviando para API Flask...")

try:
    response = requests.post(
        "http://localhost:5001/api/analyze",
        json={"capture": test_capture},
        timeout=30
    )
    
    if response.status_code == 200:
        result = response.json()
        
        print("\n✅ ANÁLISE CONCLUÍDA!")
        print(f"🤖 Total de Agentes: {result.get('total_agents')}")
        print(f"📊 Confiança Média: {result.get('average_confidence', 0):.2%}")
        print(f"\n📋 INSIGHTS ({len(result.get('insights', []))}):")
        print("-" * 70)
        
        for i, insight in enumerate(result.get('insights', []), 1):
            print(f"{i}. {insight}")
        
        print("\n" + "=" * 70)
        print("✅ Teste concluído com sucesso!")
    else:
        print(f"\n❌ Erro: {response.status_code}")
        print(response.text)

except Exception as e:
    print(f"\n❌ Erro na requisição: {str(e)}")
