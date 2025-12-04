# Módulo de Captura Forense - Hi Spy

## 📋 Documentação Acadêmica

**Instituição:** Universidade Federal do Ceará - Campus Crateús  
**Coordenação:** Prof. Marcelo Claro  
**Finalidade:** Pesquisa e educação em segurança forense digital  
**Versão:** 1.0.0  
**Data:** Novembro 2025

---

## 🎯 Objetivo

O Módulo de Captura Forense é uma ferramenta educacional desenvolvida para demonstrar técnicas de coleta de dados forenses em ambientes controlados. Destina-se exclusivamente a fins acadêmicos, sob supervisão institucional, utilizando dispositivos laboratoriais com consentimento explícito documentado.

---

## 🔧 Funcionalidades Implementadas

### 1. Termo de Consentimento Informado

**Descrição:** Interface de autorização explícita antes da coleta de dados.

**Características:**
- Checkbox de consentimento obrigatório
- Listagem clara de dados coletados
- Explicação de finalidade acadêmica
- Registro de timestamp do consentimento
- Conformidade com LGPD/GDPR

**Validação:**
- ✅ Consentimento deve ser marcado antes de iniciar captura
- ✅ Consentimento é salvo no banco de dados com timestamp
- ✅ Interface bloqueia captura sem consentimento

---

### 2. Captura de Câmera Frontal/Webcam

**Descrição:** Coleta de imagem da câmera frontal do dispositivo.

**Tecnologia:** API getUserMedia() do navegador

**Processo:**
1. Solicita permissão de acesso à câmera
2. Prioriza câmera frontal (`facingMode: "user"`)
3. Aguarda 1 segundo para ajuste de exposição
4. Captura frame único em formato JPEG (qualidade 80%)
5. Converte para Base64 para armazenamento
6. Desativa câmera após captura

**Validações:**
- ✅ Formato: data:image/jpeg;base64,{data}
- ✅ Tratamento de erro se câmera não disponível
- ✅ Limpeza de stream após uso
- ✅ Notificação visual durante captura

**Aplicações Forenses:**
- Identificação visual do operador
- Verificação de identidade
- Análise de ambiente físico
- Registro temporal de acesso

---

### 3. Geolocalização GPS

**Descrição:** Coleta de coordenadas geográficas em tempo real.

**Tecnologia:** API Geolocation do navegador

**Dados Coletados:**
- Latitude (precisão: 6 casas decimais)
- Longitude (precisão: 6 casas decimais)
- Precisão em metros
- Timestamp da coleta

**Configurações:**
```javascript
{
  enableHighAccuracy: true,  // Usa GPS se disponível
  timeout: 10000,            // Timeout de 10 segundos
  maximumAge: 0              // Não aceita cache
}
```

**Validações:**
- ✅ Latitude: -90 a +90
- ✅ Longitude: -180 a +180
- ✅ Precisão > 0 metros
- ✅ Tratamento de erro se GPS desabilitado

**Aplicações Forenses:**
- Rastreamento de localização física
- Análise de padrões de movimento
- Verificação de álibi
- Correlação geográfica de eventos

---

### 4. Metadados do Dispositivo

**Descrição:** Coleta de informações técnicas do dispositivo e navegador.

**Dados Coletados:**

| Campo | Descrição | Exemplo |
|-------|-----------|---------|
| `timestamp` | Data/hora ISO 8601 | 2025-11-29T19:45:00.000Z |
| `userAgent` | String de identificação do navegador | Mozilla/5.0 (Linux; Android 13)... |
| `platform` | Sistema operacional | Linux armv8l |
| `language` | Idioma do navegador | pt-BR |
| `screenResolution` | Resolução da tela | 1080x2400 |
| `timezone` | Fuso horário | America/Fortaleza |

**Validações:**
- ✅ Todos os campos obrigatórios presentes
- ✅ Timestamp em formato ISO 8601
- ✅ Timezone válido (IANA Time Zone Database)

**Aplicações Forenses:**
- Device fingerprinting
- Identificação de sistema operacional
- Detecção de emuladores/VMs
- Análise de perfil técnico

---

### 5. Rastreamento de IP

**Descrição:** Coleta do endereço IP público do dispositivo.

**Tecnologia:** API externa (ipify.org)

**Processo:**
1. Requisição HTTPS para https://api.ipify.org?format=json
2. Extração do IP público retornado
3. Validação de formato IPv4

**Validações:**
- ✅ Formato: xxx.xxx.xxx.xxx
- ✅ Cada octeto: 0-255
- ✅ Tratamento de erro se API indisponível

**Aplicações Forenses:**
- Identificação de provedor de internet (ISP)
- Localização aproximada (cidade/região)
- Análise de rede
- Correlação com logs de servidor

---

### 6. Sistema de Envio de Relatórios

**Descrição:** Envio automático de relatório forense por e-mail.

**Métodos de Envio:**

#### Método Principal: Gmail SMTP (Nodemailer)
- Servidor: smtp.gmail.com
- Porta: 465 (SSL)
- Autenticação: OAuth2 / App Password
- Remetente: Configurável via env

#### Método Fallback: Resend API
- Endpoint: https://api.resend.com/emails
- Autenticação: API Key
- Remetente: onboarding@resend.dev

**Formato do Relatório:**

- **Assunto:** [Hi Spy Forense] Relatório de Captura - {data/hora}
- **Formato:** HTML responsivo com estilo cyberpunk
- **Anexos:** Imagem da câmera (JPEG)
- **Destinatário:** marceloclaro@gmail.com

**Conteúdo do E-mail:**
1. Cabeçalho institucional (UFC Crateús)
2. Aviso de confidencialidade
3. Seção de informações temporais
4. Seção de dados de rede (IP)
5. Seção de metadados do dispositivo
6. Seção de geolocalização GPS (se disponível)
7. Referência à imagem anexada
8. Status de consentimento
9. Rodapé com informações acadêmicas

**Validações:**
- ✅ Teste de envio bem-sucedido (via Resend)
- ✅ Fallback automático funcional
- ✅ Anexo de imagem em Base64
- ✅ HTML renderizado corretamente

---

## 🧪 Testes e Validações

### Testes Implementados

#### 1. Teste de Envio de E-mail (`email.test.ts`)
```bash
✓ Email sent successfully via: Resend API (fallback)
```

#### 2. Testes de Integração (`forensic.integration.test.ts`)
```bash
✓ Forensic data saved successfully
✓ All required fields validated
✓ GPS coordinates validated
✓ Camera image format validated
✓ Consent validation working
✓ IP address format validated
✓ Timezone format validated
```

**Cobertura de Testes:** 7/7 testes passando (100%)

---

## 📊 Fluxo de Operação

```
┌─────────────────────────────────────────────────────────────┐
│  1. USUÁRIO ACESSA MÓDULO FORENSE                           │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  2. EXIBIÇÃO DO TERMO DE CONSENTIMENTO                      │
│     - Listagem de dados coletados                           │
│     - Explicação de finalidade acadêmica                    │
│     - Checkbox de autorização                               │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  3. USUÁRIO MARCA CHECKBOX E CLICA "AUTORIZO"               │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  4. COLETA DE METADADOS DO DISPOSITIVO                      │
│     ✓ Timestamp, User-Agent, Plataforma                    │
│     ✓ Idioma, Resolução, Timezone                          │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  5. OBTENÇÃO DO ENDEREÇO IP PÚBLICO                         │
│     → Requisição para ipify.org                             │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  6. CAPTURA DE GEOLOCALIZAÇÃO GPS                           │
│     → Solicita permissão de localização                     │
│     → Coleta latitude, longitude, precisão                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  7. CAPTURA DE CÂMERA FRONTAL                               │
│     → Solicita permissão de câmera                          │
│     → Ativa câmera frontal                                  │
│     → Captura frame único                                   │
│     → Desativa câmera                                       │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  8. COMPILAÇÃO DE DADOS FORENSES                            │
│     → Agrupa todos os dados coletados                       │
│     → Adiciona flag de consentimento                        │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  9. SALVAMENTO NO BANCO DE DADOS                            │
│     → Tabela: investigations                                │
│     → Tipo: "osint"                                         │
│     → Target: "Captura Forense Acadêmica"                   │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  10. ENVIO DE RELATÓRIO POR E-MAIL                          │
│      → Tenta Gmail SMTP (principal)                         │
│      → Se falhar, usa Resend API (fallback)                 │
│      → Anexa imagem da câmera                               │
│      → Destinatário: marceloclaro@gmail.com                 │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  11. EXIBIÇÃO DE RESULTADOS                                 │
│      → Mostra todos os dados coletados                      │
│      → Confirmação de envio de e-mail                       │
│      → Opção de nova captura                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔒 Segurança e Privacidade

### Conformidade Legal

**LGPD (Lei Geral de Proteção de Dados - Brasil)**
- ✅ Consentimento explícito e documentado
- ✅ Finalidade específica (pesquisa acadêmica)
- ✅ Transparência sobre dados coletados
- ✅ Possibilidade de recusa

**GDPR (General Data Protection Regulation - Europa)**
- ✅ Lawful basis: Consent
- ✅ Data minimization
- ✅ Purpose limitation
- ✅ Transparency

### Boas Práticas Implementadas

1. **Consentimento Informado**
   - Interface clara e compreensível
   - Listagem explícita de dados coletados
   - Explicação de finalidade
   - Registro com timestamp

2. **Segurança de Dados**
   - Transmissão via HTTPS
   - Armazenamento em banco de dados seguro
   - Credenciais de e-mail em variáveis de ambiente
   - Sem exposição de dados sensíveis em logs

3. **Minimização de Dados**
   - Coleta apenas dados necessários para fins acadêmicos
   - Sem coleta de senhas ou dados financeiros
   - Sem rastreamento contínuo

4. **Transparência**
   - Documentação completa disponível
   - Guia educativo explicando cada técnica
   - Avisos claros de uso acadêmico

---

## 🎓 Aplicações Educacionais

### Tópicos de Estudo

1. **Forense Digital**
   - Coleta de evidências digitais
   - Cadeia de custódia
   - Documentação de procedimentos

2. **Segurança da Informação**
   - Técnicas de fingerprinting
   - Rastreamento de dispositivos
   - Análise de metadados

3. **Privacidade e Proteção de Dados**
   - Legislação (LGPD/GDPR)
   - Consentimento informado
   - Direitos do titular de dados

4. **Ética em Computação**
   - Uso responsável de tecnologia
   - Limites legais e morais
   - Consequências de uso indevido

### Exercícios Práticos Sugeridos

1. **Análise de Metadados**
   - Comparar metadados de diferentes dispositivos
   - Identificar padrões únicos (fingerprinting)
   - Avaliar precisão de geolocalização

2. **Contramedidas de Privacidade**
   - Testar VPNs e proxies
   - Avaliar navegadores focados em privacidade
   - Implementar técnicas de anonimização

3. **Cadeia de Custódia**
   - Documentar processo de coleta
   - Manter integridade de evidências
   - Gerar relatórios forenses completos

4. **Aspectos Legais**
   - Estudar casos reais de invasão de privacidade
   - Analisar jurisprudência sobre provas digitais
   - Elaborar termos de consentimento

---

## ⚠️ Avisos e Limitações

### Uso Restrito

Este módulo é destinado **exclusivamente** para:
- ✅ Pesquisa acadêmica supervisionada
- ✅ Educação em segurança forense
- ✅ Dispositivos laboratoriais com consentimento
- ✅ Ambiente controlado da UFC Crateús

### Proibições

❌ **NÃO USAR PARA:**
- Vigilância não autorizada
- Coleta de dados sem consentimento
- Investigações privadas não autorizadas
- Qualquer atividade ilegal

### Consequências de Uso Indevido

- 🚫 Expulsão acadêmica
- 🚫 Processos criminais (Art. 154-A CP)
- 🚫 Multas LGPD (até 2% do faturamento)
- 🚫 Danos irreparáveis à carreira

---

## 📞 Contato e Suporte

**Coordenação Acadêmica:**  
Prof. Marcelo Claro  
Universidade Federal do Ceará - Campus Crateús  
E-mail: marceloclaro@gmail.com  
WhatsApp: +55 88 98158-7145

**Reportar Problemas:**
- Issues no repositório do projeto
- E-mail para coordenação
- Reuniões de orientação acadêmica

---

## 📚 Referências

1. **Lei Geral de Proteção de Dados (LGPD)**  
   Lei nº 13.709/2018  
   http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

2. **Código Penal Brasileiro**  
   Art. 154-A - Invasão de Dispositivo Informático  
   http://www.planalto.gov.br/ccivil_03/decreto-lei/del2848.htm

3. **GDPR (General Data Protection Regulation)**  
   Regulation (EU) 2016/679  
   https://gdpr-info.eu/

4. **MDN Web Docs - Web APIs**  
   - getUserMedia(): https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
   - Geolocation API: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API

5. **NIST Special Publication 800-86**  
   Guide to Integrating Forensic Techniques into Incident Response  
   https://csrc.nist.gov/publications/detail/sp/800-86/final

---

**Versão do Documento:** 1.0.0  
**Última Atualização:** 29 de Novembro de 2025  
**Autor:** Sistema Hi Spy - UFC Crateús  
**Revisão:** Prof. Marcelo Claro
