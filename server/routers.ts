import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createShipment,
  getShipmentById,
  listShipments,
  createMill,
  getMills,
  createExporter,
  getExporters,
  createComplianceDocument,
  getComplianceDocumentsByShipment,
  createLabResult,
  getLabResultsByShipment,
  createLogistics,
  getLogisticsByShipment,
  createAgentWorkflow,
  getAgentWorkflowsByShipment,
  createAlert,
  getActiveAlerts,
  getQuotaTracking,
  updateQuotaTracking,
} from "./db";

export const appRouter = router({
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

  // Shipment management
  shipments: router({
    create: protectedProcedure
      .input(
        z.object({
          shipmentNumber: z.string(),
          millId: z.number(),
          exporterId: z.number(),
          volumeTonnes: z.number(),
          harvestDate: z.date(),
          expectedDeliveryDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createShipment({
          ...input,
          status: "draft",
          destinationPort: "Port of Rades",
        });
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await getShipmentById(input.id);
      }),

    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return await listShipments(input.limit, input.offset);
      }),
  }),

  // Mill registry
  mills: router({
    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          location: z.string(),
          governorate: z.string().optional(),
          onhCertificationNumber: z.string(),
          seasonalCapacityTonnes: z.number().optional(),
          contactEmail: z.string().email().optional(),
          contactPhone: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createMill({
          ...input,
          onhCertificationStatus: "active",
        });
      }),

    list: protectedProcedure.query(async () => {
      return await getMills();
    }),
  }),

  // Exporter registry
  exporters: router({
    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          registrationNumber: z.string(),
          contactEmail: z.string().email().optional(),
          contactPhone: z.string().optional(),
          address: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createExporter({
          ...input,
          licenseStatus: "active",
        });
      }),

    list: protectedProcedure.query(async () => {
      return await getExporters();
    }),
  }),

  // Compliance Auditor Agent
  compliance: router({
    uploadDocument: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          documentType: z.enum([
            "EUR.1",
            "ONH_authorization",
            "Cahier_des_Charges",
            "Phytosanitary_Certificate",
            "Health_Certificate",
            "other",
          ]),
          documentNumber: z.string().optional(),
          storageUrl: z.string(),
          storageKey: z.string(),
          expiryDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createComplianceDocument({
          ...input,
          status: "submitted",
          uploadedAt: new Date(),
        });
      }),

    getDocuments: protectedProcedure
      .input(z.object({ shipmentId: z.number() }))
      .query(async ({ input }) => {
        return await getComplianceDocumentsByShipment(input.shipmentId);
      }),

    validateDocument: protectedProcedure
      .input(
        z.object({
          documentId: z.number(),
          status: z.enum(["validated", "rejected"]),
          validationNotes: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // This would update the document status in a real implementation
        return { success: true };
      }),
  }),

  // Lab Results Analyst Agent
  lab: router({
    submitResults: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          freeAcidity: z.number().optional(),
          peroxideValue: z.number().optional(),
          uvAbsorptionK232: z.number().optional(),
          uvAbsorptionK270: z.number().optional(),
          deltaK: z.number().optional(),
          fattyAcidProfile: z.record(z.string(), z.number()).optional(),
          sensorySummary: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Validate against EVOO thresholds
        let gradeClassification = "pending";
        let passStatus = "pending";

        if (
          input.freeAcidity !== undefined &&
          input.peroxideValue !== undefined
        ) {
          // EVOO thresholds: free acidity ≤ 0.8%, peroxide value ≤ 20 mEq O2/kg
          if (input.freeAcidity <= 0.8 && input.peroxideValue <= 20) {
            gradeClassification = "Extra_Virgin";
            passStatus = "pass";
          } else if (input.freeAcidity <= 2.0) {
            gradeClassification = "Virgin";
            passStatus = "pass";
          } else {
            gradeClassification = "Lampante";
            passStatus = "fail";
          }
        }

        return await createLabResult({
          ...input,
          gradeClassification,
          passStatus,
          testDate: new Date(),
        });
      }),

    getResults: protectedProcedure
      .input(z.object({ shipmentId: z.number() }))
      .query(async ({ input }) => {
        return await getLabResultsByShipment(input.shipmentId);
      }),
  }),

  // Logistics Coordinator Agent
  logistics: router({
    createTracking: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          transportRoute: z.string().optional(),
          carrierName: z.string().optional(),
          vesselName: z.string().optional(),
          containerNumber: z.string().optional(),
          departureDate: z.date().optional(),
          estimatedArrivalDate: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createLogistics({
          ...input,
          status: "scheduled",
          destinationPort: "Port of Rades",
        });
      }),

    getTracking: protectedProcedure
      .input(z.object({ shipmentId: z.number() }))
      .query(async ({ input }) => {
        return await getLogisticsByShipment(input.shipmentId);
      }),

    updateStatus: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          status: z.enum([
            "scheduled",
            "in_transit",
            "at_port",
            "delivered",
            "delayed",
            "alert",
          ]),
          currentLocation: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // This would update logistics status in a real implementation
        return { success: true };
      }),
  }),

  // Manager Agent Orchestration
  manager: router({
    createWorkflow: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          workflowType: z.enum([
            "compliance_audit",
            "lab_analysis",
            "logistics_coordination",
            "escalation",
          ]),
          assignedAgent: z.enum([
            "Compliance_Auditor_Agent",
            "Lab_Results_Analyst_Agent",
            "Logistics_Coordinator_Agent",
            "Manager_Agent",
          ]),
        })
      )
      .mutation(async ({ input }) => {
        return await createAgentWorkflow({
          ...input,
          status: "pending",
        });
      }),

    getWorkflows: protectedProcedure
      .input(z.object({ shipmentId: z.number() }))
      .query(async ({ input }) => {
        return await getAgentWorkflowsByShipment(input.shipmentId);
      }),

    escalate: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number(),
          reason: z.string(),
          suggestion: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createAgentWorkflow({
          shipmentId: input.shipmentId,
          workflowType: "escalation",
          assignedAgent: "Manager_Agent",
          status: "escalated",
          escalationReason: input.reason,
          resolutionSuggestion: input.suggestion,
        });
      }),
  }),

  // Alerts & Notifications
  alerts: router({
    create: protectedProcedure
      .input(
        z.object({
          shipmentId: z.number().optional(),
          alertType: z.enum([
            "compliance_violation",
            "lab_test_failed",
            "sensor_offline",
            "quota_threshold",
            "shipment_delay",
            "document_missing",
            "other",
          ]),
          severity: z.enum(["info", "warning", "critical"]),
          title: z.string(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await createAlert({
          ...input,
          status: "active",
        });
      }),

    getActive: protectedProcedure.query(async () => {
      const alertsList = await getActiveAlerts();
      return alertsList;
    }),
  }),

  // Quota Tracking
  quota: router({
    get: protectedProcedure
      .input(z.object({ season: z.string() }))
      .query(async ({ input }) => {
        return await getQuotaTracking(input.season);
      }),

    update: protectedProcedure
      .input(
        z.object({
          season: z.string(),
          usedTonnes: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const remaining = 56700 - input.usedTonnes;
        const percentage = (input.usedTonnes / 56700) * 100;
        return await updateQuotaTracking(input.season, {
          usedTonnes: input.usedTonnes,
          remainingTonnes: remaining,
          percentageUsed: percentage,
        });
      }),
  }),

  // Dashboard KPIs
  dashboard: router({
    getKpis: protectedProcedure.query(async () => {
      const activeShipments = await listShipments(1000);
      const alertsList = await getActiveAlerts();
      const currentSeason = new Date().getMonth() >= 10 ? "2025-2026" : "2024-2025";
      const quotaResult = await getQuotaTracking(currentSeason);
      const quotaData = quotaResult && quotaResult.length > 0 ? quotaResult[0] : null;

      return {
        activeShipments: activeShipments.length,
        complianceStatus: {
          passed: 0,
          pending: 0,
          failed: 0,
        },
        pendingLabResults: 0,
        quotaUsage: quotaData
          ? {
              used: Number(quotaData.usedTonnes),
              limit: 56700,
              percentage: Number(quotaData.percentageUsed),
            }
          : { used: 0, limit: 56700, percentage: 0 },
        activeAlerts: alertsList.length,
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
