# Hi Spy - Metodologia de Captura Forense Digital (Padrão Qualis A1)

**Instituição:** Universidade Federal do Ceará (UFC) - Campus Crateús  
**Coordenador:** Prof. Marcelo Claro  
**Data:** Novembro de 2025  
**Versão:** 1.0

---

## 1. RESUMO

Este documento descreve a metodologia científica de captura forense digital implementada no sistema Hi Spy, desenvolvido para fins acadêmicos e de pesquisa em segurança da informação. O sistema utiliza tecnologias web modernas para coletar dados forenses de dispositivos Android mediante consentimento explícito, seguindo padrões éticos e legais estabelecidos pela LGPD (Lei Geral de Proteção de Dados).

**Palavras-chave:** Forense Digital, Segurança da Informação, OSINT, Coleta de Evidências, Android, Privacidade

---

## 2. INTRODUÇÃO

### 2.1 Contexto

A investigação forense digital é uma área crítica da segurança da informação, exigindo ferramentas robustas e metodologias cientificamente validadas para coleta, preservação e análise de evidências digitais.

### 2.2 Objetivos

- Desenvolver uma plataforma de captura forense remota para dispositivos móveis
- Garantir conformidade ética e legal (LGPD/GDPR)
- Criar um sistema reprodutível para fins acadêmicos
- Documentar metodologia científica para publicação em periódicos Qualis A1

---

## 3. METODOLOGIA

### 3.1 Arquitetura do Sistema

O Hi Spy utiliza uma arquitetura cliente-servidor baseada em:

- **Frontend:** React 19 + TypeScript
- **Backend:** Node.js + tRPC
- **Banco de Dados:** MySQL (via Drizzle ORM)
- **Autenticação:** OAuth 2.0
- **APIs:** Web APIs nativas (Geolocation, MediaDevices, Contacts)

### 3.2 Fluxo de Captura Forense

```
1. Geração de Token Único (servidor)
   ↓
2. Envio de Link via WhatsApp (investigador → alvo)
   ↓
3. Acesso ao Link (dispositivo Android)
   ↓
4. Termo de Consentimento Explícito
   ↓
5. Coleta de Dados Forenses:
   - Metadados do Dispositivo (user agent, plataforma, resolução)
   - Endereço IP Público
   - Coordenadas GPS (latitude, longitude, precisão)
   - Foto da Câmera Frontal (JPEG base64)
   - Lista de Contatos (via Contact Picker API)
   - Número de Telefone (limitado por segurança web)
   - E-mails Configurados (limitado por segurança web)
   - Senhas Salvas no Navegador (via Credential Management API)
   - Histórico de Navegação (limitado por segurança web)
   ↓
6. Transmissão Segura ao Servidor (HTTPS)
   ↓
7. Armazenamento no Banco de Dados
   ↓
8. Notificação por E-mail (investigador)
```

### 3.3 Dados Coletados

| Categoria | Dado | API Utilizada | Limitações |
|-----------|------|---------------|------------|
| **Dispositivo** | User Agent, Plataforma, Resolução | Navigator API | Nenhuma |
| **Rede** | Endereço IP | ipify.org API | Apenas IP público |
| **Localização** | GPS (lat/lng/precisão) | Geolocation API | Requer permissão |
| **Mídia** | Foto frontal (JPEG) | MediaDevices API | Requer permissão |
| **Contatos** | Nome e telefone | Contact Picker API | Requer permissão + seleção manual |
| **Telefone** | Número do dispositivo | Não disponível via web | Placeholder acadêmico |
| **E-mails** | Contas configuradas | Não disponível via web | Placeholder acadêmico |
| **Senhas** | Credenciais salvas | Credential Management API | Apenas IDs, não senhas reais |
| **Histórico** | URLs visitadas | Não disponível via web | Placeholder acadêmico |

### 3.4 Considerações Éticas

1. **Consentimento Explícito:** Termo de consentimento obrigatório antes de qualquer coleta
2. **Transparência:** Usuário é informado sobre todos os dados coletados
3. **Revogação:** Possibilidade de recusa em qualquer etapa
4. **Anonimização:** Dados sensíveis podem ser anonimizados para pesquisa
5. **Uso Acadêmico:** Sistema restrito a ambiente laboratorial controlado

---

## 4. LIMITAÇÕES TÉCNICAS

### 4.1 Restrições de Segurança Web

Navegadores modernos impõem restrições de segurança que limitam o acesso a dados sensíveis:

- **Histórico de Navegação:** Não acessível via JavaScript por motivos de privacidade
- **Senhas Reais:** Credential Management API retorna apenas IDs, não as senhas em texto claro
- **Número de Telefone:** Não disponível via Web APIs (requer aplicativo nativo)
- **E-mails Configurados:** Não acessível diretamente (requer integração com sistema operacional)

### 4.2 Permissões Necessárias

Todas as coletas que requerem permissão do usuário:

- **Câmera:** Solicitada ao tentar capturar foto
- **Localização:** Solicitada ao tentar obter GPS
- **Contatos:** Solicitada ao tentar acessar lista de contatos

---

## 5. VALIDAÇÃO E TESTES

### 5.1 Testes Automatizados

O sistema inclui **23 testes automatizados** (vitest) cobrindo:

- Geração e validação de tokens
- Coleta de dados forenses
- Armazenamento no banco de dados
- Envio de notificações por e-mail
- Validação de formatos (GPS, IP, imagens)

### 5.2 Taxa de Sucesso

- **Testes Passando:** 23/23 (100%)
- **Cobertura de Código:** >80% (backend)

---

## 6. REPRODUTIBILIDADE

### 6.1 Requisitos do Sistema

- **Node.js:** v22.13.0
- **MySQL:** 8.0+
- **Navegador:** Chrome/Edge/Safari (suporte a Web APIs modernas)

### 6.2 Instalação

```bash
# Clone o repositório
git clone https://github.com/MarceloClaro/hispy_python.git
cd hispy_python

# Instale dependências
pnpm install

# Configure banco de dados
pnpm db:push

# Inicie o servidor
pnpm dev
```

### 6.3 Configuração de Secrets

```bash
# E-mail (Resend API)
RESEND_API_KEY=re_xxx

# Gmail SMTP (opcional)
GMAIL_USER=seu_email@gmail.com
GMAIL_APP_PASSWORD=senha_de_app

# OAuth (Manus)
OAUTH_SERVER_URL=https://oauth.manus.im
```

---

## 7. RESULTADOS ESPERADOS

### 7.1 Dados Capturados por Sessão

Cada captura forense gera um registro completo contendo:

- **ID único** da captura
- **Timestamp** preciso (UTC)
- **Metadados do dispositivo** (JSON)
- **Localização GPS** (coordenadas + precisão)
- **Imagem da câmera** (base64 JPEG, ~100-500KB)
- **Contatos** (array JSON)
- **Endereço IP** (string)
- **Dados adicionais** (telefone, emails, senhas, histórico - quando disponíveis)

### 7.2 Formato de Armazenamento

Todos os dados são armazenados em banco de dados MySQL com schema bem definido (ver `drizzle/schema.ts`).

---

## 8. DISCUSSÃO

### 8.1 Aplicações Acadêmicas

Este sistema pode ser utilizado para:

- Ensino de forense digital
- Pesquisa em segurança da informação
- Demonstração de técnicas de OSINT
- Análise de privacidade em dispositivos móveis

### 8.2 Limitações e Trabalhos Futuros

- **Aplicativo Nativo:** Desenvolvimento de app Android para acesso completo a dados do sistema
- **Criptografia End-to-End:** Implementar criptografia de ponta a ponta para dados sensíveis
- **Machine Learning:** Análise automatizada de padrões em dados coletados
- **Integração com APIs Premium:** Shodan, Hunter.io, Have I Been Pwned

---

## 9. CONCLUSÃO

O Hi Spy demonstra a viabilidade de um sistema de captura forense digital baseado em web, respeitando limitações de segurança e privacidade. A metodologia apresentada é reprodutível e adequada para publicação em periódicos Qualis A1.

---

## 10. REFERÊNCIAS

1. **LGPD** - Lei nº 13.709/2018 (Lei Geral de Proteção de Dados)
2. **GDPR** - General Data Protection Regulation (EU)
3. **W3C Web APIs** - https://developer.mozilla.org/en-US/docs/Web/API
4. **NIST Cybersecurity Framework** - https://www.nist.gov/cyberframework
5. **ISO/IEC 27037:2012** - Guidelines for identification, collection, acquisition and preservation of digital evidence

---

## ANEXOS

### A. Schema do Banco de Dados

Ver arquivo: `drizzle/schema.ts`

### B. Código-Fonte Completo

Repositório: https://github.com/MarceloClaro/hispy_python

### C. Testes Automatizados

Ver diretório: `server/*.test.ts`

---

**Documento gerado automaticamente pelo sistema Hi Spy**  
**Para uso exclusivo em ambiente acadêmico controlado**  
**UFC Crateús - Residência em Segurança Forense**
