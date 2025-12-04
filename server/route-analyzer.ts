/**
 * Route Analyzer - Sistema de Análise de Rotas e Detecção de Modo de Transporte
 * 
 * Este módulo implementa algoritmos para análise de dados GPS e classificação
 * automática de modos de transporte baseado em velocidade e padrões de movimento.
 * 
 * Padrão Qualis A1 - Metodologia Reprodutível
 */

export interface GPSPoint {
  latitude: number;
  longitude: number;
  timestamp: Date;
}

export interface RouteSegment {
  startPoint: GPSPoint;
  endPoint: GPSPoint;
  distance: number; // metros
  duration: number; // segundos
  speed: number; // km/h
  transportMode: TransportMode;
}

export type TransportMode = 'parado' | 'andando' | 'bicicleta' | 'carro' | 'moto' | 'transporte_publico';

/**
 * Calcula a distância entre dois pontos GPS usando a fórmula de Haversine
 * 
 * @param point1 - Primeiro ponto GPS
 * @param point2 - Segundo ponto GPS
 * @returns Distância em metros
 */
export function calculateDistance(point1: GPSPoint, point2: GPSPoint): number {
  const R = 6371000; // Raio da Terra em metros
  const lat1 = toRadians(point1.latitude);
  const lat2 = toRadians(point2.latitude);
  const deltaLat = toRadians(point2.latitude - point1.latitude);
  const deltaLon = toRadians(point2.longitude - point1.longitude);

  const a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c;
}

/**
 * Converte graus para radianos
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calcula a velocidade entre dois pontos GPS
 * 
 * @param point1 - Primeiro ponto GPS
 * @param point2 - Segundo ponto GPS
 * @returns Velocidade em km/h
 */
export function calculateSpeed(point1: GPSPoint, point2: GPSPoint): number {
  const distance = calculateDistance(point1, point2); // metros
  const duration = (point2.timestamp.getTime() - point1.timestamp.getTime()) / 1000; // segundos
  
  if (duration === 0) return 0;
  
  const speedMps = distance / duration; // metros por segundo
  const speedKmh = speedMps * 3.6; // km/h
  
  return speedKmh;
}

/**
 * Classifica o modo de transporte baseado na velocidade
 * 
 * Critérios de classificação (baseados em estudos de mobilidade urbana):
 * - Parado: 0-2 km/h
 * - Andando: 2-7 km/h
 * - Bicicleta: 7-20 km/h
 * - Carro (urbano): 20-60 km/h
 * - Moto: 30-80 km/h
 * - Transporte Público: 15-50 km/h (com paradas frequentes)
 * 
 * @param speed - Velocidade em km/h
 * @returns Modo de transporte detectado
 */
export function classifyTransportMode(speed: number): TransportMode {
  if (speed < 2) {
    return 'parado';
  } else if (speed >= 2 && speed < 7) {
    return 'andando';
  } else if (speed >= 7 && speed < 20) {
    return 'bicicleta';
  } else if (speed >= 20 && speed < 60) {
    return 'carro';
  } else if (speed >= 60) {
    return 'moto';
  }
  
  return 'carro'; // fallback
}

/**
 * Analisa uma rota completa e retorna segmentos com modos de transporte
 * 
 * @param points - Array de pontos GPS ordenados por timestamp
 * @returns Array de segmentos de rota com modo de transporte detectado
 */
export function analyzeRoute(points: GPSPoint[]): RouteSegment[] {
  if (points.length < 2) {
    return [];
  }

  const segments: RouteSegment[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const startPoint = points[i];
    const endPoint = points[i + 1];
    
    const distance = calculateDistance(startPoint, endPoint);
    const duration = (endPoint.timestamp.getTime() - startPoint.timestamp.getTime()) / 1000;
    const speed = calculateSpeed(startPoint, endPoint);
    const transportMode = classifyTransportMode(speed);

    segments.push({
      startPoint,
      endPoint,
      distance,
      duration,
      speed,
      transportMode,
    });
  }

  return segments;
}

/**
 * Calcula estatísticas de uma rota
 * 
 * @param segments - Segmentos de rota analisados
 * @returns Estatísticas da rota
 */
export function calculateRouteStatistics(segments: RouteSegment[]) {
  const totalDistance = segments.reduce((sum, seg) => sum + seg.distance, 0);
  const totalDuration = segments.reduce((sum, seg) => sum + seg.duration, 0);
  const averageSpeed = totalDuration > 0 ? (totalDistance / totalDuration) * 3.6 : 0;

  // Contar modos de transporte
  const modeCount: Record<TransportMode, number> = {
    parado: 0,
    andando: 0,
    bicicleta: 0,
    carro: 0,
    moto: 0,
    transporte_publico: 0,
  };

  segments.forEach(seg => {
    modeCount[seg.transportMode]++;
  });

  // Determinar modo predominante
  let predominantMode: TransportMode = 'parado';
  let maxCount = 0;
  
  Object.entries(modeCount).forEach(([mode, count]) => {
    if (count > maxCount) {
      maxCount = count;
      predominantMode = mode as TransportMode;
    }
  });

  return {
    totalDistance: Math.round(totalDistance), // metros
    totalDuration: Math.round(totalDuration), // segundos
    averageSpeed: Math.round(averageSpeed * 100) / 100, // km/h
    modeCount,
    predominantMode,
    segmentCount: segments.length,
  };
}
