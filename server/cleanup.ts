/**
 * Hi Spy - Sistema de Limpeza de Dados
 * Endpoints para gerenciamento e limpeza do banco de dados
 */

import { getDb } from "./db";
import { forensicCaptures } from "../drizzle/schema";
import { sql } from "drizzle-orm";

/**
 * Limpa TODOS os dados do banco de dados
 * ⚠️ ATENÇÃO: Esta operação é IRREVERSÍVEL!
 */
export async function deleteAllForensicData(): Promise<{
  success: boolean;
  deletedCount: number;
  message: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        deletedCount: 0,
        message: "Erro: Banco de dados não disponível"
      };
    }

    // Contar registros antes de deletar
    const allRecords = await db.select().from(forensicCaptures);
    const count = allRecords.length;

    // Deletar TODOS os registros
    await db.delete(forensicCaptures);

    return {
      success: true,
      deletedCount: count,
      message: `✅ ${count} capturas forenses foram permanentemente deletadas`
    };
  } catch (error) {
    console.error("Erro ao limpar dados:", error);
    return {
      success: false,
      deletedCount: 0,
      message: `Erro ao limpar dados: ${error}`
    };
  }
}

/**
 * Deleta capturas mais antigas que X dias
 */
export async function deleteOldCaptures(daysOld: number): Promise<{
  success: boolean;
  deletedCount: number;
  message: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        success: false,
        deletedCount: 0,
        message: "Erro: Banco de dados não disponível"
      };
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // Buscar registros antigos
    const oldRecords = await db
      .select()
      .from(forensicCaptures)
      .where(sql`captured_at < ${cutoffDate.toISOString()}`);

    const count = oldRecords.length;

    // Deletar registros antigos
    if (count > 0) {
      await db
        .delete(forensicCaptures)
        .where(sql`captured_at < ${cutoffDate.toISOString()}`);
    }

    return {
      success: true,
      deletedCount: count,
      message: `✅ ${count} capturas com mais de ${daysOld} dias foram deletadas`
    };
  } catch (error) {
    console.error("Erro ao deletar capturas antigas:", error);
    return {
      success: false,
      deletedCount: 0,
      message: `Erro: ${error}`
    };
  }
}

/**
 * Obtém estatísticas do banco de dados
 */
export async function getDatabaseStats(): Promise<{
  totalCaptures: number;
  totalContacts: number;
  totalSMS: number;
  totalGPS: number;
  totalPhotos: number;
  oldestCapture: string | null;
  newestCapture: string | null;
  totalSizeEstimate: string;
}> {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Banco de dados não disponível");
    }

    const allCaptures = await db.select().from(forensicCaptures);

    const stats = {
      totalCaptures: allCaptures.length,
      totalContacts: allCaptures.reduce((acc: number, cap: any) => acc + (cap.contacts?.length || 0), 0),
      totalSMS: allCaptures.reduce((acc: number, cap: any) => acc + (cap.smsMessages?.length || 0), 0),
      totalGPS: allCaptures.filter((cap: any) => cap.latitude && cap.longitude).length,
      totalPhotos: allCaptures.filter((cap: any) => cap.cameraImage).length,
      oldestCapture: allCaptures.length > 0 
        ? String(allCaptures.sort((a: any, b: any) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime())[0].capturedAt) 
        : null,
      newestCapture: allCaptures.length > 0
        ? String(allCaptures.sort((a: any, b: any) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime())[0].capturedAt)
        : null,
      totalSizeEstimate: `~${(JSON.stringify(allCaptures).length / 1024 / 1024).toFixed(2)} MB`
    };

    return stats;
  } catch (error) {
    console.error("Erro ao obter estatísticas:", error);
    throw error;
  }
}
