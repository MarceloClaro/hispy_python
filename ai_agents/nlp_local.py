"""
NLP Local - Análise de texto sem dependências pesadas
Usa regex patterns e heurísticas para análise rápida
"""

import re
from typing import Dict, List, Any
from collections import Counter


# Palavras positivas e negativas em português
POSITIVE_WORDS = {
    'bom', 'ótimo', 'excelente', 'maravilhoso', 'perfeito', 'feliz', 'alegre',
    'amor', 'sucesso', 'vitória', 'ganhar', 'conquistar', 'melhor', 'incrível',
    'fantástico', 'adorar', 'amar', 'gostar', 'legal', 'bacana', 'top', 'show'
}

NEGATIVE_WORDS = {
    'ruim', 'péssimo', 'horrível', 'terrível', 'triste', 'raiva', 'ódio',
    'fracasso', 'perder', 'pior', 'mal', 'problema', 'erro', 'falha',
    'medo', 'preocupado', 'ansioso', 'estresse', 'difícil', 'complicado'
}

# Patterns para entidades
PATTERNS = {
    'email': r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b',
    'phone_br': r'\b(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?\d{4,5}[-\s]?\d{4}\b',
    'cpf': r'\b\d{3}\.?\d{3}\.?\d{3}[-\s]?\d{2}\b',
    'cnpj': r'\b\d{2}\.?\d{3}\.?\d{3}/?0001[-\s]?\d{2}\b',
    'url': r'https?://(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&/=]*)',
    'ip_address': r'\b(?:\d{1,3}\.){3}\d{1,3}\b',
    'credit_card': r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b',
    'date_br': r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b',
    'money_br': r'R\$\s?\d{1,3}(?:\.\d{3})*(?:,\d{2})?',
    'cep': r'\b\d{5}[-\s]?\d{3}\b',
}

# Patterns para nomes próprios (heurística simples)
NAME_PATTERN = r'\b[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ][a-záàâãéèêíïóôõöúçñ]+(?:\s+[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÖÚÇÑ][a-záàâãéèêíïóôõöúçñ]+)+\b'

# Cidades brasileiras comuns
CITIES = {
    'São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador', 'Fortaleza',
    'Belo Horizonte', 'Manaus', 'Curitiba', 'Recife', 'Goiânia',
    'Porto Alegre', 'Belém', 'Guarulhos', 'Campinas', 'São Luís',
    'São Gonçalo', 'Maceió', 'Duque de Caxias', 'Natal', 'Teresina'
}

# Estados brasileiros
STATES = {
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
}


def analyze_sentiment(text: str) -> Dict[str, Any]:
    """
    Analisa sentimento usando contagem de palavras positivas/negativas
    
    Returns:
        {
            "label": "positive" | "negative" | "neutral",
            "score": 0.75,
            "confidence": "high" | "medium" | "low",
            "positive_count": 3,
            "negative_count": 1
        }
    """
    text_lower = text.lower()
    words = re.findall(r'\b\w+\b', text_lower)
    
    positive_count = sum(1 for word in words if word in POSITIVE_WORDS)
    negative_count = sum(1 for word in words if word in NEGATIVE_WORDS)
    
    total = positive_count + negative_count
    
    if total == 0:
        return {
            "label": "neutral",
            "score": 0.5,
            "confidence": "low",
            "positive_count": 0,
            "negative_count": 0
        }
    
    score = positive_count / total
    
    if score > 0.6:
        label = "positive"
    elif score < 0.4:
        label = "negative"
    else:
        label = "neutral"
    
    confidence = "high" if total >= 5 else "medium" if total >= 2 else "low"
    
    return {
        "label": label,
        "score": round(score, 3),
        "confidence": confidence,
        "positive_count": positive_count,
        "negative_count": negative_count
    }


def extract_entities(text: str) -> List[Dict[str, Any]]:
    """
    Extrai entidades usando regex patterns
    
    Returns:
        [
            {"type": "email", "value": "joao@example.com", "position": 10},
            {"type": "phone", "value": "(11) 98765-4321", "position": 45},
            {"type": "person", "value": "João Silva", "position": 0}
        ]
    """
    entities = []
    
    # Extrair entidades com patterns
    for entity_type, pattern in PATTERNS.items():
        matches = re.finditer(pattern, text)
        for match in matches:
            entities.append({
                "type": entity_type,
                "value": match.group(),
                "position": match.start(),
                "confidence": 0.9
            })
    
    # Extrair nomes próprios (heurística)
    name_matches = re.finditer(NAME_PATTERN, text)
    for match in name_matches:
        name = match.group()
        # Filtrar nomes que não são cidades conhecidas
        if name not in CITIES and not any(state in name for state in STATES):
            entities.append({
                "type": "person",
                "value": name,
                "position": match.start(),
                "confidence": 0.7
            })
    
    # Extrair cidades
    for city in CITIES:
        if city in text:
            entities.append({
                "type": "location",
                "value": city,
                "position": text.index(city),
                "confidence": 0.95
            })
    
    # Ordenar por posição
    entities.sort(key=lambda x: x["position"])
    
    return entities


def extract_keywords(text: str, top_n: int = 10) -> List[Dict[str, Any]]:
    """
    Extrai palavras-chave mais frequentes
    
    Returns:
        [
            {"word": "investigação", "count": 5, "relevance": 0.8},
            {"word": "dados", "count": 3, "relevance": 0.6}
        ]
    """
    # Remover pontuação e converter para minúsculas
    text_clean = re.sub(r'[^\w\s]', ' ', text.lower())
    words = text_clean.split()
    
    # Stopwords em português
    stopwords = {
        'o', 'a', 'os', 'as', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das',
        'em', 'no', 'na', 'nos', 'nas', 'por', 'para', 'com', 'sem', 'sob',
        'e', 'ou', 'mas', 'que', 'se', 'é', 'são', 'foi', 'ser', 'estar',
        'ter', 'fazer', 'dizer', 'muito', 'mais', 'menos', 'também', 'já'
    }
    
    # Filtrar stopwords e palavras curtas
    filtered_words = [w for w in words if w not in stopwords and len(w) > 3]
    
    # Contar frequências
    word_counts = Counter(filtered_words)
    
    # Pegar top N
    top_words = word_counts.most_common(top_n)
    
    if not top_words:
        return []
    
    max_count = top_words[0][1]
    
    return [
        {
            "word": word,
            "count": count,
            "relevance": round(count / max_count, 3)
        }
        for word, count in top_words
    ]


def detect_threats(text: str) -> Dict[str, Any]:
    """
    Detecta possíveis ameaças ou conteúdo suspeito
    
    Returns:
        {
            "has_threats": True,
            "threat_level": "high" | "medium" | "low",
            "threats_found": ["ameaça de violência", "linguagem ofensiva"],
            "confidence": 0.85
        }
    """
    text_lower = text.lower()
    
    # Palavras de ameaça
    threat_words = {
        'matar', 'morte', 'arma', 'violência', 'ameaça', 'explodir',
        'bomba', 'sequestro', 'roubo', 'assalto', 'droga', 'tráfico'
    }
    
    # Palavras ofensivas
    offensive_words = {
        'idiota', 'burro', 'estúpido', 'imbecil', 'otário'
    }
    
    threats_found = []
    threat_count = 0
    
    for word in threat_words:
        if word in text_lower:
            threats_found.append(f"palavra de ameaça: {word}")
            threat_count += 1
    
    for word in offensive_words:
        if word in text_lower:
            threats_found.append(f"linguagem ofensiva: {word}")
            threat_count += 0.5
    
    has_threats = threat_count > 0
    
    if threat_count >= 3:
        threat_level = "high"
    elif threat_count >= 1:
        threat_level = "medium"
    else:
        threat_level = "low"
    
    confidence = min(threat_count / 5, 1.0)
    
    return {
        "has_threats": has_threats,
        "threat_level": threat_level,
        "threats_found": threats_found,
        "confidence": round(confidence, 3)
    }


# Teste standalone
if __name__ == "__main__":
    print("=== TESTE NLP LOCAL ===\n")
    
    texto_teste = """
    Olá João Silva! Seu pedido foi aprovado.
    Entre em contato pelo telefone (11) 98765-4321 ou email joao@example.com
    Endereço: Rua das Flores, 123 - São Paulo/SP - CEP 01234-567
    Valor total: R$ 1.500,00
    CPF: 123.456.789-00
    
    Estamos muito felizes em atendê-lo! Excelente negócio!
    """
    
    print("1. Análise de Sentimento:")
    sentiment = analyze_sentiment(texto_teste)
    print(f"   {sentiment}\n")
    
    print("2. Extração de Entidades:")
    entities = extract_entities(texto_teste)
    for entity in entities:
        print(f"   - {entity['type']}: {entity['value']} (conf: {entity['confidence']})")
    print()
    
    print("3. Palavras-chave:")
    keywords = extract_keywords(texto_teste, top_n=5)
    for kw in keywords:
        print(f"   - {kw['word']}: {kw['count']}x (relevância: {kw['relevance']})")
    print()
    
    print("4. Detecção de Ameaças:")
    threats = detect_threats(texto_teste)
    print(f"   {threats}\n")
    
    print("✅ Testes concluídos!")
