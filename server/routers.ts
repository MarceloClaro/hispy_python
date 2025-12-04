import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { createInvestigation, getUserInvestigations, getInvestigationsByType, getDb } from "./db";
import { sendForensicReport } from "./email";
import { 
  createCaptureToken, 
  validateCaptureToken, 
  markTokenAsUsed, 
  saveForensicCapture,
  getUserCaptureTokens,
  getUserForensicCaptures 
} from "./forensic-db";
import { forensicCaptures } from "../drizzle/schema";
import { desc, eq } from "drizzle-orm";
import { deleteAllForensicData, getDatabaseStats } from "./cleanup";
import { analyzeWithSherlock, predictiveScan, getSherlockAgents, checkFlaskHealth, investigateWithOSINT, getOSINTAgents, analyzeFrames } from "./sherlock-api";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  investigations: router({
    create: protectedProcedure
      .input(z.object({
        type: z.enum(["osint", "ip_tracking", "exif_analysis", "cpf"]),
        target: z.string(),
        data: z.any(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createInvestigation({
          userId: ctx.user.id,
          type: input.type,
          target: input.target,
          data: input.data,
        });
        return { success: true };
      }),

    list: protectedProcedure
      .input(z.object({
        limit: z.number().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        return await getUserInvestigations(ctx.user.id, input?.limit);
      }),

    listByType: protectedProcedure
      .input(z.object({
        type: z.enum(["osint", "ip_tracking", "exif_analysis", "cpf"]),
      }))
      .query(async ({ ctx, input }) => {
        return await getInvestigationsByType(ctx.user.id, input.type);
      }),
  }),

  forensic: router({
    sendReport: protectedProcedure
      .input(z.object({
        forensicData: z.any(),
        recipientEmail: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        const result = await sendForensicReport(
          input.forensicData,
          input.recipientEmail
        );
        return result;
      }),
  }),

  capture: router({
    // Generate a new capture token
    createToken: protectedProcedure
      .input(z.object({
        targetName: z.string().optional(),
        targetPhone: z.string().optional(),
        expiresInHours: z.number().optional().default(24),
      }))
      .mutation(async ({ ctx, input }) => {
        const result = await createCaptureToken(
          ctx.user.id,
          input.targetName,
          input.targetPhone,
          input.expiresInHours
        );
        
        // Generate full URL - use the actual server URL
        const baseUrl = process.env.NODE_ENV === 'production' 
          ? (process.env.VITE_FRONTEND_FORGE_API_URL || 'https://forge.manus.ai')
          : 'https://3000-i9vefa9xiw6kj4ts88ya2-65bcfe1b.manusvm.computer';
        const captureUrl = `${baseUrl}/capture/${result.token}`;
        
        return {
          ...result,
          url: captureUrl,
        };
      }),

    // Validate a token (public endpoint)
    validateToken: publicProcedure
      .input(z.object({
        token: z.string(),
      }))
      .query(async ({ input }) => {
        return await validateCaptureToken(input.token);
      }),

    // Submit forensic data (public endpoint)
    submitData: publicProcedure
      .input(z.object({
        token: z.string(),
        deviceInfo: z.any().optional(),
        ipAddress: z.string().optional(),
        latitude: z.string().optional(),
        longitude: z.string().optional(),
        gpsAccuracy: z.string().optional(),
        cameraImage: z.string().optional(),
        videoData: z.string().optional(),
        contacts: z.array(z.any()).optional(),
        phoneNumber: z.string().optional(),
        emails: z.array(z.string()).optional(),
        browserPasswords: z.array(z.any()).optional(),
        browserHistory: z.array(z.any()).optional(),
        consentGiven: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        // Validate token
        const validation = await validateCaptureToken(input.token);
        
        if (!validation.valid) {
          throw new Error(validation.error || "Token inválido");
        }

        // Save forensic data
        const captureId = await saveForensicCapture(
          validation.tokenId!,
          validation.userId!,
          {
            deviceInfo: input.deviceInfo,
            ipAddress: input.ipAddress,
            latitude: input.latitude,
            longitude: input.longitude,
            gpsAccuracy: input.gpsAccuracy,
            cameraImage: input.cameraImage,
            videoData: input.videoData,
            contacts: input.contacts,
            phoneNumber: input.phoneNumber,
            emails: input.emails,
            browserPasswords: input.browserPasswords,
            browserHistory: input.browserHistory,
            consentGiven: input.consentGiven,
          }
        );

        // Mark token as used
        await markTokenAsUsed(validation.tokenId!);

        // Send email notification
        await sendForensicReport(
          {
            ...input,
            timestamp: new Date().toISOString(),
            tokenId: validation.tokenId,
            captureId,
          },
          "marceloclaro@gmail.com"
        );

        return {
          success: true,
          captureId,
        };
      }),

    // Get user's capture tokens
    getTokens: protectedProcedure
      .query(async ({ ctx }) => {
        return await getUserCaptureTokens(ctx.user.id);
      }),

    // Get user's forensic captures
    getCaptures: protectedProcedure
      .input(z.object({
        limit: z.number().optional().default(50),
      }))
      .query(async ({ ctx, input }) => {
        return await getUserForensicCaptures(ctx.user.id, input.limit);
      }),
    
    // Public endpoint for admin panel (temporary for debug)
    getAllCaptures: publicProcedure
      .input(z.object({
        limit: z.number().optional().default(50),
      }).optional())
      .query(async ({ input }) => {
        const limit = input?.limit || 50;
        // Get all captures from database (for admin panel)
        const db = await getDb();
        if (!db) return [];
        
        const captures = await db
          .select()
          .from(forensicCaptures)
          .orderBy(desc(forensicCaptures.capturedAt))
          .limit(limit);
        
        return captures;
      }),

    // Check for new captures (for real-time notifications)
    checkNewCaptures: publicProcedure
      .input(z.object({
        lastCheckTime: z.string(), // ISO timestamp
      }))
      .query(async ({ input }) => {
        const db = await getDb();
        if (!db) return { hasNew: false, newCaptures: [] };
        
        const { gt } = await import("drizzle-orm");
        const lastCheck = new Date(input.lastCheckTime);
        
        const newCaptures = await db
          .select()
          .from(forensicCaptures)
          .where(gt(forensicCaptures.capturedAt, lastCheck))
          .orderBy(desc(forensicCaptures.capturedAt))
          .limit(10);
        
        return {
          hasNew: newCaptures.length > 0,
          newCaptures,
          count: newCaptures.length,
        };
      }),

    // Delete expired tokens
    deleteExpiredTokens: protectedProcedure
      .mutation(async ({ ctx }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Import captureTokens from schema
        const { captureTokens } = await import("../drizzle/schema");
        const { lt } = await import("drizzle-orm");
        
        // Delete tokens where expiresAt < now
        const result = await db
          .delete(captureTokens)
          .where(lt(captureTokens.expiresAt, new Date()));
        
        // Count tokens before deletion
        const expiredTokens = await db
          .select()
          .from(captureTokens)
          .where(lt(captureTokens.expiresAt, new Date()));
        
        const deletedCount = expiredTokens.length;
        
        // Delete expired tokens
        if (deletedCount > 0) {
          await db
            .delete(captureTokens)
            .where(lt(captureTokens.expiresAt, new Date()));
        }
        
        return {
          success: true,
          deletedCount,
        };
      }),
    
    // Update Sherlock cache
    updateSherlockCache: publicProcedure
      .input(z.object({
        captureId: z.number(),
        sherlockCache: z.any(),
        sherlockAnalyzedAt: z.string(),
      }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        await db
          .update(forensicCaptures)
          .set({
            sherlockCache: input.sherlockCache,
            sherlockAnalyzedAt: new Date(input.sherlockAnalyzedAt),
          })
          .where(eq(forensicCaptures.id, input.captureId));
        
        return { success: true };
      }),
  }),
  
  // Cleanup endpoints
  cleanup: router({
    deleteAll: publicProcedure
      .mutation(async () => {
        return await deleteAllForensicData();
      }),
    
    getStats: publicProcedure
      .query(async () => {
        return await getDatabaseStats();
      }),
  }),
  
  // Sherlock AI endpoints
  sherlock: router({
    analyze: publicProcedure
      .input(z.object({ captureId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Buscar captura completa
        const capture = await db
          .select()
          .from(forensicCaptures)
          .where(eq(forensicCaptures.id, input.captureId))
          .limit(1);
        
        if (!capture || capture.length === 0) {
          throw new Error("Captura não encontrada");
        }
        
        // Chamar API Flask
        return await analyzeWithSherlock(capture[0]);
      }),
    
    scan: publicProcedure
      .query(async () => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Buscar todas as capturas
        const captures = await db.select().from(forensicCaptures);
        
        // Chamar scanning preditivo
        return await predictiveScan(captures);
      }),
    
    agents: publicProcedure
      .query(async () => {
        return await getSherlockAgents();
      }),
    
    health: publicProcedure
      .query(async () => {
        return await checkFlaskHealth();
      }),
  }),
  
  // OSINT endpoints
  osint: router({
    investigate: publicProcedure
      .input(z.object({ captureId: z.number() }))
      .mutation(async ({ input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        // Buscar captura completa
        const capture = await db
          .select()
          .from(forensicCaptures)
          .where(eq(forensicCaptures.id, input.captureId))
          .limit(1);
        
        if (!capture || capture.length === 0) {
          throw new Error("Captura não encontrada");
        }
        
        // Chamar API Flask OSINT
        return await investigateWithOSINT(capture[0]);
      }),
    
    agents: publicProcedure
      .query(async () => {
        return await getOSINTAgents();
      }),
  }),
  
  // Video frame analysis
  frames: router({
    analyze: publicProcedure
      .input(z.object({ 
        frames: z.array(z.string()),
        captureId: z.number().optional(),
        ipAddress: z.string().optional()
      }))
      .mutation(async ({ input }) => {
        return await analyzeFrames(input.frames, input.captureId, input.ipAddress);
      }),
  }),
});

export type AppRouter = typeof appRouter;
