import nodemailer from 'nodemailer';
import { Resend } from 'resend';

interface EmailData {
  to: string;
  subject: string;
  html: string;
  attachments?: Array<{
    filename: string;
    content: string;
    encoding: string;
  }>;
}

/**
 * Send email using Gmail SMTP (primary method)
 */
async function sendViaGmail(data: EmailData): Promise<boolean> {
  try {
    const gmailUser = process.env.GMAIL_USER;
    const gmailPass = process.env.GMAIL_APP_PASSWORD;

    if (!gmailUser || !gmailPass) {
      console.warn('[Email] Gmail credentials not configured');
      return false;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: `"Hi Spy Forense - UFC Crateús" <${gmailUser}>`,
      to: data.to,
      subject: data.subject,
      html: data.html,
      attachments: data.attachments,
    });

    console.log('[Email] Sent successfully via Gmail to:', data.to);
    return true;
  } catch (error) {
    console.error('[Email] Gmail send failed:', error);
    return false;
  }
}

/**
 * Send email using Resend API (fallback method)
 */
async function sendViaResend(data: EmailData): Promise<boolean> {
  try {
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!resendApiKey) {
      console.warn('[Email] Resend API key not configured');
      return false;
    }

    const resend = new Resend(resendApiKey);

    await resend.emails.send({
      from: 'Hi Spy Forense <onboarding@resend.dev>',
      to: data.to,
      subject: data.subject,
      html: data.html,
    });

    console.log('[Email] Sent successfully via Resend to:', data.to);
    return true;
  } catch (error) {
    console.error('[Email] Resend send failed:', error);
    return false;
  }
}

/**
 * Send forensic report email with automatic fallback
 */
export async function sendForensicReport(
  forensicData: any,
  recipientEmail: string = 'marceloclaro@gmail.com'
): Promise<{ success: boolean; method?: string; error?: string }> {
  const emailHtml = generateForensicReportHTML(forensicData);

  const emailData: EmailData = {
    to: recipientEmail,
    subject: `[Hi Spy Forense] Relatório de Captura - ${new Date().toLocaleString('pt-BR')}`,
    html: emailHtml,
  };

  // Add camera image as attachment if available
  if (forensicData.cameraImage) {
    const base64Data = forensicData.cameraImage.split(',')[1];
    emailData.attachments = [
      {
        filename: 'captura_camera.jpg',
        content: base64Data,
        encoding: 'base64',
      },
    ];
  }

  // Try Gmail first
  const gmailSuccess = await sendViaGmail(emailData);
  if (gmailSuccess) {
    return { success: true, method: 'Gmail SMTP' };
  }

  // Fallback to Resend
  const resendSuccess = await sendViaResend(emailData);
  if (resendSuccess) {
    return { success: true, method: 'Resend API (fallback)' };
  }

  // Both methods failed
  return {
    success: false,
    error: 'Falha ao enviar e-mail por ambos os métodos (Gmail e Resend)',
  };
}

/**
 * Generate HTML for forensic report email
 */
function generateForensicReportHTML(data: any): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Relatório Forense - Hi Spy</title>
  <style>
    body {
      font-family: 'Courier New', monospace;
      background-color: #0a0a0a;
      color: #00ff00;
      padding: 20px;
      margin: 0;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background-color: #1a1a1a;
      border: 2px solid #00ff00;
      padding: 30px;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #00ff00;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .header h1 {
      color: #00ff00;
      text-transform: uppercase;
      letter-spacing: 3px;
      margin: 0;
    }
    .header p {
      color: #888;
      font-size: 12px;
      margin: 5px 0 0 0;
    }
    .section {
      margin-bottom: 30px;
    }
    .section-title {
      color: #00ff00;
      font-size: 14px;
      font-weight: bold;
      text-transform: uppercase;
      border-bottom: 1px solid #00ff00;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .data-row {
      display: flex;
      padding: 8px 0;
      border-bottom: 1px solid #333;
    }
    .data-label {
      color: #00ff00;
      font-weight: bold;
      width: 200px;
      flex-shrink: 0;
    }
    .data-value {
      color: #fff;
      flex: 1;
    }
    .warning {
      background-color: #ff0000;
      color: #fff;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
      font-weight: bold;
    }
    .footer {
      text-align: center;
      color: #666;
      font-size: 11px;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #333;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔒 Relatório de Captura Forense</h1>
      <p>Hi Spy - UFC Crateús - Prof. Marcelo Claro</p>
    </div>

    <div class="warning">
      ⚠️ DOCUMENTO CONFIDENCIAL - USO ACADÊMICO RESTRITO
    </div>

    <div class="section">
      <div class="section-title">📅 Informações Temporais</div>
      <div class="data-row">
        <span class="data-label">Timestamp:</span>
        <span class="data-value">${data.timestamp || 'N/A'}</span>
      </div>
      <div class="data-row">
        <span class="data-label">Timezone:</span>
        <span class="data-value">${data.timezone || 'N/A'}</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">🌐 Dados de Rede</div>
      <div class="data-row">
        <span class="data-label">Endereço IP:</span>
        <span class="data-value">${data.ipAddress || 'N/A'}</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">📱 Metadados do Dispositivo</div>
      <div class="data-row">
        <span class="data-label">Plataforma:</span>
        <span class="data-value">${data.platform || 'N/A'}</span>
      </div>
      <div class="data-row">
        <span class="data-label">User Agent:</span>
        <span class="data-value">${data.userAgent || 'N/A'}</span>
      </div>
      <div class="data-row">
        <span class="data-label">Idioma:</span>
        <span class="data-value">${data.language || 'N/A'}</span>
      </div>
      <div class="data-row">
        <span class="data-label">Resolução de Tela:</span>
        <span class="data-value">${data.screenResolution || 'N/A'}</span>
      </div>
    </div>

    ${data.location ? `
    <div class="section">
      <div class="section-title">📍 Geolocalização GPS</div>
      <div class="data-row">
        <span class="data-label">Latitude:</span>
        <span class="data-value">${data.location.latitude.toFixed(6)}</span>
      </div>
      <div class="data-row">
        <span class="data-label">Longitude:</span>
        <span class="data-value">${data.location.longitude.toFixed(6)}</span>
      </div>
      <div class="data-row">
        <span class="data-label">Precisão:</span>
        <span class="data-value">${data.location.accuracy.toFixed(2)} metros</span>
      </div>
      <div class="data-row">
        <span class="data-label">Google Maps:</span>
        <span class="data-value">
          <a href="https://www.google.com/maps?q=${data.location.latitude},${data.location.longitude}" 
             style="color: #00ff00;">
            Ver no Mapa
          </a>
        </span>
      </div>
    </div>
    ` : ''}

    ${data.cameraImage ? `
    <div class="section">
      <div class="section-title">📸 Captura de Câmera</div>
      <p style="color: #888; font-size: 12px; margin-bottom: 10px;">
        Imagem capturada da câmera frontal/webcam (anexada ao e-mail)
      </p>
    </div>
    ` : ''}

    <div class="section">
      <div class="section-title">✅ Consentimento</div>
      <div class="data-row">
        <span class="data-label">Status:</span>
        <span class="data-value" style="color: #00ff00; font-weight: bold;">
          ${data.consentGiven ? '✓ AUTORIZADO' : '✗ NÃO AUTORIZADO'}
        </span>
      </div>
    </div>

    <div class="footer">
      <p>Este relatório foi gerado automaticamente pelo sistema Hi Spy</p>
      <p>Universidade Federal do Ceará - Campus Crateús</p>
      <p>Coordenação: Prof. Marcelo Claro</p>
    </div>
  </div>
</body>
</html>
  `;
}
