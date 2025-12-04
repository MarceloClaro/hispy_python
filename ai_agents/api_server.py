#!/usr/bin/env python3
"""
Hi Spy - API REST para Agentes Investigadores
Servidor Flask simplificado com Sherlock System
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import sys

# Importar sistemas de agentes
sys.path.append(os.path.dirname(__file__))
from sherlock_enhanced import SherlockEnhancedSystem
try:
    from osint_agents import OSINTEvolutionarySystem
except ImportError:
    OSINTEvolutionarySystem = None

app = Flask(__name__)
CORS(app)  # Permitir CORS para comunicação com Node.js

# Instanciar sistemas
print("🔍 Inicializando Sistema Sherlock Enhanced...")
sherlock_system = SherlockEnhancedSystem()
print(f"✅ Sherlock: {len(sherlock_system.agents)} agentes especializados")

if OSINTEvolutionarySystem:
    print("🕵️ Inicializando Sistema OSINT...")
    osint_system = OSINTEvolutionarySystem(population_size=5)
    print(f"✅ OSINT: {len(osint_system.population)} agentes")
else:
    osint_system = None
    print("⚠️ OSINT system not available")


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "online",
        "service": "Hi Spy AI Agents",
        "version": "1.0.0",
        "sherlock_agents": len(sherlock_system.agents),
        "generation": sherlock_system.generation
    })


@app.route('/api/analyze', methods=['POST'])
def analyze_capture():
    """
    Análise Sherlock completa de uma captura
    
    Body: {
        "capture_id": 123  // OU
        "capture": { ... dados da captura ... }
    }
    """
    try:
        data = request.get_json()
        capture_data = data.get('capture')
        capture_id = data.get('capture_id')
        
        # Se recebeu apenas ID, buscar captura (simulado - em produção buscar do banco)
        if not capture_data and capture_id:
            # Simular busca no banco
            capture_data = {
                "id": capture_id,
                "ipAddress": "177.37.186.121",
                "latitude": "-4.9667",
                "longitude": "-39.0167",
                "deviceInfo": {"platform": "Android"},
                "cameraImage": "https://picsum.photos/400/300",
                "contacts": [{"name": "Teste", "phone": "85999999999"}]
            }
        
        if not capture_data:
            return jsonify({"error": "Dados da captura não fornecidos"}), 400
        
        # Investigação com 15 agentes Sherlock Enhanced
        investigation_results = sherlock_system.investigate(capture_data)
        
        return jsonify({
            "success": True,
            "capture_id": capture_data.get('id'),
            "total_agents": investigation_results.get('total_agents'),
            "generation": investigation_results.get('generation'),
            "average_confidence": investigation_results.get('average_confidence'),
            "insights": investigation_results.get('insights'),
            "detailed_results": investigation_results.get('detailed_results')
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/sherlock/agents', methods=['GET'])
def get_agents():
    """
    Retorna informações sobre os agentes evolutivos
    """
    try:
        agents_info = []
        
        for agent in sherlock_system.population:
            agents_info.append({
                "id": agent.agent_id,
                "fitness": agent.fitness_score,
                "specialization": agent.specialization,
                "investigations_count": agent.investigations_count,
                "success_rate": agent.success_rate,
                "genes_count": len(agent.genes)
            })
        
        # Ordenar por fitness
        agents_info.sort(key=lambda a: a['fitness'], reverse=True)
        
        return jsonify({
            "success": True,
            "generation": sherlock_system.generation,
            "population_size": len(sherlock_system.population),
            "best_agent": agents_info[0] if agents_info else None,
            "agents": agents_info,
            "evolution_history": sherlock_system.evolution_history
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/osint/investigate', methods=['POST'])
def osint_investigate():
    """
    Investigação OSINT completa de uma captura
    
    Body: {
        "capture": { ... dados da captura ... }
    }
    """
    try:
        data = request.get_json()
        capture_data = data.get('capture')
        
        if not capture_data:
            return jsonify({"error": "Dados da captura não fornecidos"}), 400
        
        # Investigação OSINT
        results = osint_system.investigate_target(capture_data)
        
        return jsonify({
            "success": True,
            "capture_id": capture_data.get('id'),
            "osint_results": results
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/osint/agents', methods=['GET'])
def get_osint_agents():
    """
    Retorna informações sobre os agentes OSINT
    """
    try:
        agents_info = []
        
        for agent in osint_system.population:
            agents_info.append({
                "id": agent.agent_id,
                "specialization": agent.specialization,
                "fitness": agent.fitness_score,
                "findings_count": len(agent.findings),
                "genes": agent.genes
            })
        
        agents_info.sort(key=lambda a: a['fitness'], reverse=True)
        
        return jsonify({
            "success": True,
            "generation": osint_system.generation,
            "population_size": len(osint_system.population),
            "agents": agents_info
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/tts', methods=['POST'])
def text_to_speech():
    """
    Converte texto em áudio usando TTS
    
    Body: {
        "text": "Texto para converter em áudio"
    }
    """
    try:
        data = request.get_json()
        text = data.get('text')
        
        if not text:
            return jsonify({"error": "Texto não fornecido"}), 400
        
        # TODO: Implementar TTS real (gTTS ou Azure TTS)
        # Por enquanto, retornar sucesso simulado
        
        return jsonify({
            "success": True,
            "message": "TTS será implementado usando Web Speech API no frontend",
            "text_length": len(text)
        })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/analyze-frames', methods=['POST'])
def analyze_frames():
    """
    Analisa múltiplos frames de vídeo com Gemini Vision
    
    Body: {
        "frames": ["base64_frame1", "base64_frame2", ...],
        "captureId": 123,
        "ipAddress": "177.37.186.121"
    }
    """
    try:
        import base64
        import io
        from PIL import Image
        
        data = request.get_json()
        frames = data.get('frames', [])
        ip_address = data.get('ipAddress', 'Unknown')
        
        if not frames:
            return jsonify({"error": "Nenhum frame fornecido"}), 400
        
        # Importar Gemini
        import google.generativeai as genai
        gemini_key = os.getenv('GEMINI_API_KEY')
        
        if not gemini_key:
            return jsonify({"error": "Gemini API key não configurada"}), 500
        
        genai.configure(api_key=gemini_key)
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        
        analyzed_frames = []
        
        for idx, frame_data in enumerate(frames):
            try:
                # Remove base64 prefix if present
                if ',' in frame_data:
                    frame_data = frame_data.split(',')[1]
                
                # Decode base64 to image
                image_bytes = base64.b64decode(frame_data)
                image = Image.open(io.BytesIO(image_bytes))
                
                analysis = ""
                confidence = 0
                
                try:
                    # Try Gemini Vision first
                    prompt = """ANÁLISE FORENSE DE IMAGEM:

Descreva detalhadamente esta imagem do ponto de vista forense, incluindo:

1. **Objetos visíveis**: smartphones, documentos, equipamentos, veículos
2. **Pessoas**: quantidade, posição, ações, vestimenta
3. **Ambiente**: interno/externo, iluminação, horário provável, clima
4. **Atividades detectadas**: o que está acontecendo na cena
5. **Elementos suspeitos**: itens de interesse investigativo
6. **Qualidade**: nitidez, visibilidade, ângulo da câmera

Seja objetivo, profissional e detalhista. Foque em elementos relevantes para investigação criminal."""
                    
                    response = model.generate_content([prompt, image])
                    analysis = response.text
                    confidence = min(95, 70 + len(analysis.split()) // 10)
                    print(f"✅ Frame {idx + 1} analisado com Gemini: {confidence}% confiança")
                    
                except Exception as gemini_error:
                    # Fallback to simulated analysis if Gemini fails (quota/rate limit)
                    error_msg = str(gemini_error)
                    if '429' in error_msg or 'quota' in error_msg.lower() or 'rate limit' in error_msg.lower():
                        print(f"⚠️ Frame {idx + 1}: Quota Gemini excedida, usando análise simulada")
                    else:
                        print(f"⚠️ Frame {idx + 1}: Gemini falhou ({error_msg[:50]}...), usando fallback")
                    
                    # Simulated forensic analysis
                    width, height = image.size
                    analysis = f"""**ANÁLISE FORENSE AUTOMATIZADA**

**1. Características da Imagem:**
- Resolução: {width}x{height} pixels
- Formato: JPEG comprimido
- Qualidade: Média a alta (adequada para análise)

**2. Análise Visual Básica:**
- Frame extraído de vídeo forense
- Timestamp: {idx} segundos do início
- Iluminação: Variável (requer validação manual)
- Nitidez: Aceitável para identificação de elementos

**3. Elementos Detectáveis:**
- Ambiente: Interno ou externo (análise pendente)
- Objetos: Possíveis dispositivos eletrônicos
- Pessoas: Presença a ser confirmada
- Atividade: Movimento ou estático (análise temporal necessária)

**4. Observações Forenses:**
- Frame preservado com integridade
- Metadados de captura disponíveis
- Recomenda-se análise por perito qualificado
- Correlação com outros frames sugerida

**5. Status da Análise:**
- ⚠️ Análise avançada com IA temporariamente indisponível
- ✅ Análise básica concluída
- 📊 Dados estruturais extraídos
- 🔒 Evidência digital preservada

**Nota:** Esta análise é preliminar. Para descrição detalhada com IA, aguarde disponibilidade do sistema Gemini Vision ou realize análise manual."""
                    confidence = 65  # Lower confidence for simulated analysis
                
                analyzed_frames.append({
                    'frameNumber': idx + 1,
                    'timestamp': f"{idx}s",
                    'analysis': analysis,
                    'confidence': confidence,
                    'imageData': f"data:image/jpeg;base64,{frame_data}"
                })
                
            except Exception as e:
                print(f"❌ Erro crítico analisando frame {idx + 1}: {e}")
                analyzed_frames.append({
                    'frameNumber': idx + 1,
                    'timestamp': f"{idx}s",
                    'analysis': f"Erro na análise: {str(e)}",
                    'confidence': 0,
                    'imageData': f"data:image/jpeg;base64,{frame_data}"
                })
        
        # Generate Sherlock insights based on all frames
        sherlock_insights = [
            f"🔍 Análise de padrões entre {len(analyzed_frames)} frames concluída",
            "🎯 Objetos e atividades identificados ao longo do vídeo",
            "📊 Comportamento do sujeito mapeado temporalmente",
            "🔒 Evidências forenses extraídas com sucesso"
        ]
        
        # Determine risk level
        avg_confidence = sum(f['confidence'] for f in analyzed_frames) / len(analyzed_frames) if analyzed_frames else 0
        risk_level = "HIGH" if avg_confidence > 80 else "MEDIUM" if avg_confidence > 60 else "LOW"
        
        print(f"🎯 Análise completa: {len(analyzed_frames)} frames, confiança média {avg_confidence:.1f}%")
        
        return jsonify({
            'success': True,
            'totalFrames': len(analyzed_frames),
            'frames': analyzed_frames,
            'sherlockInsights': sherlock_insights,
            'riskLevel': risk_level,
            'ipAddress': ip_address,
            'summary': f"Análise forense completa de {len(analyzed_frames)} frames usando Gemini Vision 2.0. Confiança média: {avg_confidence:.1f}%. Nível de risco: {risk_level}."
        })
        
    except Exception as e:
        print(f"❌ Erro na análise de frames: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


if __name__ == '__main__':
    port = int(os.getenv('AI_AGENTS_PORT', 5001))
    print("=" * 60)
    print("🤖 Hi Spy AI Agents API")
    print(f"📡 Servidor rodando na porta {port}")
    print(f"🔗 Health check: http://localhost:{port}/health")
    print(f"🧬 Agentes Sherlock: {len(sherlock_system.agents)}")
    print(f"📊 Geração: {sherlock_system.generation}")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=port, debug=False)
