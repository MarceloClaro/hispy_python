#!/usr/bin/env python3
"""
Script para popular banco de dados com capturas realistas
"""

import json
from datetime import datetime, timedelta
import random

# Dados realistas brasileiros
CITIES = [
    {"name": "São Paulo", "lat": "-23.5505", "lon": "-46.6333", "state": "SP"},
    {"name": "Rio de Janeiro", "lat": "-22.9068", "lon": "-43.1729", "state": "RJ"},
    {"name": "Fortaleza", "lat": "-3.7172", "lon": "-38.5433", "state": "CE"},
    {"name": "Brasília", "lat": "-15.7942", "lon": "-47.8822", "state": "DF"},
    {"name": "Salvador", "lat": "-12.9714", "lon": "-38.5014", "state": "BA"},
    {"name": "Belo Horizonte", "lat": "-19.9167", "lon": "-43.9345", "state": "MG"},
    {"name": "Curitiba", "lat": "-25.4284", "lon": "-49.2733", "state": "PR"},
    {"name": "Recife", "lat": "-8.0476", "lon": "-34.8770", "state": "PE"},
    {"name": "Porto Alegre", "lat": "-30.0346", "lon": "-51.2177", "state": "RS"},
    {"name": "Manaus", "lat": "-3.1190", "lon": "-60.0217", "state": "AM"},
]

NAMES = [
    "João Silva", "Maria Santos", "Pedro Oliveira", "Ana Costa", "Carlos Souza",
    "Juliana Lima", "Rafael Alves", "Fernanda Rodrigues", "Lucas Ferreira", "Camila Martins",
    "Bruno Pereira", "Patrícia Ribeiro", "Gustavo Carvalho", "Mariana Gomes", "Felipe Barbosa",
    "Amanda Dias", "Rodrigo Nascimento", "Beatriz Araújo", "Thiago Cardoso", "Larissa Mendes"
]

DEVICE_INFO = [
    {"userAgent": "Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36", "platform": "Android", "model": "Samsung Galaxy S21"},
    {"userAgent": "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36", "platform": "Android", "model": "Google Pixel 7"},
    {"userAgent": "Mozilla/5.0 (Linux; Android 11; Moto G9 Plus) AppleWebKit/537.36", "platform": "Android", "model": "Motorola Moto G9 Plus"},
    {"userAgent": "Mozilla/5.0 (Linux; Android 12; Redmi Note 11) AppleWebKit/537.36", "platform": "Android", "model": "Xiaomi Redmi Note 11"},
    {"userAgent": "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15", "platform": "iOS", "model": "iPhone 14 Pro"},
]

IPS = [
    "177.37.186.121", "201.23.45.67", "189.45.67.89", "200.150.30.45", "191.36.8.1",
    "179.191.64.23", "186.232.151.72", "187.111.220.54", "177.126.80.20", "200.98.145.33"
]

EMAILS = [
    "teste@gmail.com", "user@hotmail.com", "contato@yahoo.com", "info@outlook.com",
    "admin@empresa.com.br", "suporte@servico.com", "vendas@loja.com.br"
]

BROWSER_HISTORY = [
    "https://www.google.com/search?q=como+fazer+transferencia+bancaria",
    "https://www.facebook.com/",
    "https://www.instagram.com/",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.mercadolivre.com.br/",
    "https://www.amazon.com.br/",
    "https://www.netflix.com/",
    "https://mail.google.com/",
    "https://web.whatsapp.com/",
    "https://twitter.com/"
]

def generate_contacts(count=3):
    """Gerar lista de contatos"""
    contacts = []
    used_names = set()
    
    for _ in range(count):
        name = random.choice([n for n in NAMES if n not in used_names])
        used_names.add(name)
        
        ddd = random.choice(["11", "21", "85", "61", "71", "31", "41", "81", "51", "92"])
        phone = f"{ddd}9{random.randint(10000000, 99999999)}"
        
        contacts.append({
            "name": name,
            "phone": phone
        })
    
    return contacts

def generate_emails(count=2):
    """Gerar lista de emails"""
    return random.sample(EMAILS, min(count, len(EMAILS)))

def generate_browser_history(count=5):
    """Gerar histórico de navegação"""
    return random.sample(BROWSER_HISTORY, min(count, len(BROWSER_HISTORY)))

def generate_capture(index):
    """Gerar uma captura realista"""
    city = random.choice(CITIES)
    device = random.choice(DEVICE_INFO)
    
    # Variar horário
    hours_ago = random.randint(1, 720)  # Até 30 dias atrás
    captured_at = datetime.now() - timedelta(hours=hours_ago)
    
    # Gerar dados
    capture = {
        "tokenId": 1,
        "userId": 1,
        "deviceInfo": json.dumps(device),
        "ipAddress": random.choice(IPS),
        "latitude": city["lat"],
        "longitude": city["lon"],
        "gpsAccuracy": str(random.uniform(5.0, 20.0)),
        "cameraImage": f"https://picsum.photos/400/300?random={index}",
        "contacts": json.dumps(generate_contacts(random.randint(2, 5))),
        "phoneNumber": f"{random.choice(['11', '21', '85'])}9{random.randint(10000000, 99999999)}",
        "emails": json.dumps(generate_emails(random.randint(1, 3))),
        "browserHistory": json.dumps(generate_browser_history(random.randint(3, 8))),
        "capturedAt": captured_at.strftime("%Y-%m-%d %H:%M:%S")
    }
    
    return capture

def generate_sql_inserts(count=30):
    """Gerar SQL para inserir capturas"""
    print(f"-- Inserindo {count} capturas realistas")
    print("-- Gerado em:", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    print()
    
    for i in range(1, count + 1):
        capture = generate_capture(i)
        
        sql = f"""INSERT INTO forensic_captures (tokenId, userId, deviceInfo, ipAddress, latitude, longitude, gpsAccuracy, cameraImage, contacts, phoneNumber, emails, browserHistory, capturedAt) VALUES ({capture['tokenId']}, {capture['userId']}, '{capture['deviceInfo']}', '{capture['ipAddress']}', '{capture['latitude']}', '{capture['longitude']}', '{capture['gpsAccuracy']}', '{capture['cameraImage']}', '{capture['contacts']}', '{capture['phoneNumber']}', '{capture['emails']}', '{capture['browserHistory']}', '{capture['capturedAt']}');"""
        
        print(sql)
        print()

if __name__ == "__main__":
    print("=" * 80)
    print("🗄️  Hi Spy - Gerador de Dados Realistas")
    print("=" * 80)
    print()
    
    generate_sql_inserts(30)
    
    print("=" * 80)
    print("✅ SQL gerado com sucesso!")
    print("💡 Execute os comandos SQL acima no banco de dados")
    print("=" * 80)
