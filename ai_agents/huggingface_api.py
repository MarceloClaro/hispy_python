"""
Hugging Face Inference API Integration
Usa modelos hospedados no Hugging Face via HTTP (sem instalação local)
"""

import requests
from typing import Dict, List, Any, Optional

# Inference API endpoint (novo router)
HF_API_URL = "https://router.huggingface.co/models/"

# Modelos recomendados (gratuitos e rápidos)
MODELS = {
    "sentiment": "cardiffnlp/twitter-roberta-base-sentiment-latest",  # Análise de sentimento
    "ner": "dslim/bert-base-NER",  # Named Entity Recognition
    "zero_shot": "facebook/bart-large-mnli",  # Classificação zero-shot
    "image_classification": "google/vit-base-patch16-224",  # Vision Transformer
    "object_detection": "facebook/detr-resnet-50",  # Detecção de objetos
}


def query_huggingface(model_id: str, payload: Dict[str, Any], api_key: Optional[str] = None) -> Dict[str, Any]:
    """
    Faz query na Hugging Face Inference API
    
    Args:
        model_id: ID do modelo no Hugging Face
        payload: Dados para enviar ao modelo
        api_key: Token de API (opcional, mas recomendado para evitar rate limit)
    
    Returns:
        Resposta do modelo
    """
    headers = {}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"
    
    response = requests.post(
        f"{HF_API_URL}{model_id}",
        headers=headers,
        json=payload,
        timeout=30
    )
    
    if response.status_code == 200:
        return response.json()
    else:
        return {"error": f"HTTP {response.status_code}: {response.text}"}


def analyze_sentiment(text: str) -> Dict[str, Any]:
    """
    Analisa sentimento de um texto
    
    Returns:
        {
            "label": "positive" | "negative" | "neutral",
            "score": 0.95,
            "confidence": "high"
        }
    """
    try:
        result = query_huggingface(
            MODELS["sentiment"],
            {"inputs": text}
        )
        
        if isinstance(result, list) and len(result) > 0:
            # Pegar o resultado com maior score
            best = max(result[0], key=lambda x: x["score"])
            
            return {
                "label": best["label"].lower(),
                "score": round(best["score"], 3),
                "confidence": "high" if best["score"] > 0.8 else "medium" if best["score"] > 0.5 else "low"
            }
        
        return {"label": "neutral", "score": 0.5, "confidence": "low", "error": str(result)}
        
    except Exception as e:
        return {"label": "neutral", "score": 0.5, "confidence": "low", "error": str(e)}


def extract_entities(text: str) -> List[Dict[str, Any]]:
    """
    Extrai entidades nomeadas (pessoas, locais, organizações)
    
    Returns:
        [
            {"entity": "PER", "word": "João Silva", "score": 0.99},
            {"entity": "LOC", "word": "São Paulo", "score": 0.95},
            {"entity": "ORG", "word": "Google", "score": 0.92}
        ]
    """
    try:
        result = query_huggingface(
            MODELS["ner"],
            {"inputs": text}
        )
        
        if isinstance(result, list):
            # Agrupar tokens consecutivos da mesma entidade
            entities = []
            current_entity = None
            
            for item in result:
                if "entity" in item and "word" in item:
                    entity_type = item["entity"].replace("B-", "").replace("I-", "")
                    
                    if current_entity and current_entity["entity"] == entity_type:
                        # Continuar entidade anterior
                        current_entity["word"] += " " + item["word"].replace("##", "")
                        current_entity["score"] = max(current_entity["score"], item["score"])
                    else:
                        # Nova entidade
                        if current_entity:
                            entities.append(current_entity)
                        
                        current_entity = {
                            "entity": entity_type,
                            "word": item["word"].replace("##", ""),
                            "score": round(item["score"], 3)
                        }
            
            if current_entity:
                entities.append(current_entity)
            
            return entities
        
        return []
        
    except Exception:
        return []


def classify_image(image_base64: str) -> List[Dict[str, Any]]:
    """
    Classifica uma imagem (base64)
    
    Returns:
        [
            {"label": "person", "score": 0.95},
            {"label": "outdoor", "score": 0.87},
            {"label": "street", "score": 0.72}
        ]
    """
    try:
        # Remover prefixo data:image/...;base64, se existir
        if "base64," in image_base64:
            image_base64 = image_base64.split("base64,")[1]
        
        import base64
        image_bytes = base64.b64decode(image_base64)
        
        headers = {"Content-Type": "application/octet-stream"}
        response = requests.post(
            f"{HF_API_URL}{MODELS['image_classification']}",
            headers=headers,
            data=image_bytes,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            if isinstance(result, list):
                return [
                    {
                        "label": item["label"],
                        "score": round(item["score"], 3)
                    }
                    for item in result[:5]  # Top 5
                ]
        
        return []
        
    except Exception:
        return []


def detect_objects(image_base64: str) -> List[Dict[str, Any]]:
    """
    Detecta objetos em uma imagem
    
    Returns:
        [
            {"label": "person", "score": 0.99, "box": {"xmin": 100, "ymin": 50, "xmax": 300, "ymax": 400}},
            {"label": "car", "score": 0.95, "box": {"xmin": 400, "ymin": 200, "xmax": 600, "ymax": 350}}
        ]
    """
    try:
        if "base64," in image_base64:
            image_base64 = image_base64.split("base64,")[1]
        
        import base64
        image_bytes = base64.b64decode(image_base64)
        
        headers = {"Content-Type": "application/octet-stream"}
        response = requests.post(
            f"{HF_API_URL}{MODELS['object_detection']}",
            headers=headers,
            data=image_bytes,
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            if isinstance(result, list):
                return [
                    {
                        "label": item["label"],
                        "score": round(item["score"], 3),
                        "box": item.get("box", {})
                    }
                    for item in result
                    if item["score"] > 0.5  # Apenas alta confiança
                ]
        
        return []
        
    except Exception:
        return []


def classify_text_zero_shot(text: str, candidate_labels: List[str]) -> Dict[str, Any]:
    """
    Classifica texto em categorias customizadas (zero-shot)
    
    Args:
        text: Texto para classificar
        candidate_labels: Lista de categorias possíveis
    
    Returns:
        {
            "labels": ["categoria1", "categoria2"],
            "scores": [0.95, 0.82]
        }
    """
    try:
        result = query_huggingface(
            MODELS["zero_shot"],
            {
                "inputs": text,
                "parameters": {"candidate_labels": candidate_labels}
            }
        )
        
        if "labels" in result and "scores" in result:
            return {
                "labels": result["labels"],
                "scores": [round(s, 3) for s in result["scores"]]
            }
        
        return {"labels": [], "scores": []}
        
    except Exception:
        return {"labels": [], "scores": []}


# Teste standalone
if __name__ == "__main__":
    print("=== TESTE HUGGING FACE INFERENCE API ===\n")
    
    # Teste 1: Análise de sentimento
    print("1. Análise de Sentimento:")
    sentiment = analyze_sentiment("This is amazing! I love it!")
    print(f"   Resultado: {sentiment}\n")
    
    # Teste 2: NER
    print("2. Named Entity Recognition:")
    entities = extract_entities("João Silva mora em São Paulo e trabalha na Google")
    print(f"   Entidades: {entities}\n")
    
    # Teste 3: Zero-shot classification
    print("3. Classificação Zero-Shot:")
    classification = classify_text_zero_shot(
        "Preciso comprar um carro novo",
        ["compras", "trabalho", "lazer", "urgente"]
    )
    print(f"   Classificação: {classification}\n")
    
    print("✅ Testes concluídos!")
