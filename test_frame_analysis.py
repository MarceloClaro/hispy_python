#!/usr/bin/env python3
"""
Teste de integração: Análise de frames com Gemini Vision
"""
import requests
import json
import base64
from PIL import Image, ImageDraw, ImageFont
import io

# Criar uma imagem de teste simples
def create_test_frame():
    """Cria uma imagem de teste com texto"""
    img = Image.new('RGB', (640, 480), color=(30, 30, 30))
    draw = ImageDraw.Draw(img)
    
    # Desenhar texto
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 40)
    except:
        font = ImageFont.load_default()
    
    draw.text((50, 200), "TESTE FORENSE", fill=(0, 255, 0), font=font)
    draw.text((50, 250), "Smartphone visível", fill=(255, 255, 255))
    draw.text((50, 280), "Ambiente interno", fill=(255, 255, 255))
    
    # Converter para base64
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG')
    img_bytes = buffer.getvalue()
    img_base64 = base64.b64encode(img_bytes).decode('utf-8')
    
    return f"data:image/jpeg;base64,{img_base64}"

# Criar 3 frames de teste
print("🎬 Criando frames de teste...")
frames = [create_test_frame() for _ in range(3)]
print(f"✅ {len(frames)} frames criados")

# Chamar API Flask
print("\n📡 Chamando API Flask /api/analyze-frames...")
response = requests.post(
    'http://localhost:5001/api/analyze-frames',
    json={
        'frames': frames,
        'captureId': 1,
        'ipAddress': '177.37.186.121'
    },
    timeout=60
)

print(f"Status: {response.status_code}")

if response.status_code == 200:
    result = response.json()
    print("\n✅ SUCESSO!")
    print(f"Total de frames analisados: {result.get('totalFrames')}")
    print(f"Nível de risco: {result.get('riskLevel')}")
    print(f"Resumo: {result.get('summary')}")
    print(f"\nInsights Sherlock:")
    for insight in result.get('sherlockInsights', []):
        print(f"  - {insight}")
    
    print(f"\nAnálise do Frame 1:")
    if result.get('frames'):
        frame1 = result['frames'][0]
        print(f"  Timestamp: {frame1.get('timestamp')}")
        print(f"  Confiança: {frame1.get('confidence')}%")
        print(f"  Análise: {frame1.get('analysis')[:200]}...")
else:
    print(f"\n❌ ERRO: {response.status_code}")
    print(response.text)
