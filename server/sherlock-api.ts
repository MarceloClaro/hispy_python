/**
 * Hi Spy - Proxy para API Flask (Sherlock System)
 * Comunicação entre Node.js e Python
 */

const FLASK_API_URL = process.env.FLASK_API_URL || 'http://localhost:5001';

/**
 * Análise Sherlock completa de uma captura
 */
export async function analyzeWithSherlock(captureData: any): Promise<{
  success: boolean;
  sherlock_analysis?: string;
  agent_investigation?: any;
  best_agent?: any;
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/sherlock/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ capture: captureData }),
    });

    if (!response.ok) {
      throw new Error(`Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao chamar API Sherlock:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Scanning preditivo de múltiplas capturas
 */
export async function predictiveScan(captures: any[]): Promise<{
  success: boolean;
  scan_results?: any;
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/sherlock/scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ captures }),
    });

    if (!response.ok) {
      throw new Error(`Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao chamar scanning preditivo:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Obter informações dos agentes evolutivos
 */
export async function getSherlockAgents(): Promise<{
  success: boolean;
  generation?: number;
  population_size?: number;
  best_agent?: any;
  agents?: any[];
  evolution_history?: any[];
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/sherlock/agents`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao obter agentes Sherlock:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Health check da API Flask
 */
/**
 * Investigação OSINT completa de uma captura
 */
export async function investigateWithOSINT(captureData: any): Promise<{
  success: boolean;
  osint_results?: any;
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/osint/investigate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ capture: captureData }),
    });

    if (!response.ok) {
      throw new Error(`Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao chamar OSINT:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Obter informações dos agentes OSINT
 */
export async function getOSINTAgents(): Promise<{
  success: boolean;
  generation?: number;
  population_size?: number;
  agents?: any[];
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/osint/agents`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao obter agentes OSINT:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Análise de múltiplos frames com Gemini Vision
 */
export async function analyzeFrames(frames: string[], captureId?: number, ipAddress?: string): Promise<{
  success: boolean;
  totalFrames?: number;
  frames?: Array<{
    frameNumber: number;
    timestamp: string;
    analysis: string;
    confidence: number;
    imageData: string;
  }>;
  sherlockInsights?: string[];
  riskLevel?: string;
  ipAddress?: string;
  summary?: string;
  error?: string;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/api/analyze-frames`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        frames,
        captureId,
        ipAddress 
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: response.statusText }));
      throw new Error(errorData.error || `Flask API error: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Erro ao analisar frames:', error);
    return {
      success: false,
      error: String(error)
    };
  }
}

/**
 * Health check da API Flask
 */
export async function checkFlaskHealth(): Promise<{
  status: string;
  service?: string;
  version?: string;
  sherlock_agents?: number;
  generation?: number;
}> {
  try {
    const response = await fetch(`${FLASK_API_URL}/health`, {
      method: 'GET',
    });

    if (!response.ok) {
      return { status: 'offline' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    return { status: 'offline' };
  }
}
