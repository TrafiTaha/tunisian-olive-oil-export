import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock database functions
vi.mock("./db", () => ({
  createShipment: vi.fn(async (data) => ({ id: 1, ...data })),
  getShipmentById: vi.fn(async (id) => ({ id, shipmentNumber: "SHIP-001" })),
  listShipments: vi.fn(async () => [{ id: 1, shipmentNumber: "SHIP-001" }]),
  createMill: vi.fn(async (data) => ({ id: 1, ...data })),
  getMills: vi.fn(async () => [{ id: 1, name: "Mill A" }]),
  createExporter: vi.fn(async (data) => ({ id: 1, ...data })),
  getExporters: vi.fn(async () => [{ id: 1, name: "Exporter A" }]),
  createComplianceDocument: vi.fn(async (data) => ({ id: 1, ...data })),
  getComplianceDocumentsByShipment: vi.fn(async () => []),
  createLabResult: vi.fn(async (data) => ({ id: 1, ...data })),
  getLabResultsByShipment: vi.fn(async () => []),
  createLogistics: vi.fn(async (data) => ({ id: 1, ...data })),
  getLogisticsByShipment: vi.fn(async () => []),
  createAgentWorkflow: vi.fn(async (data) => ({ id: 1, ...data })),
  getAgentWorkflowsByShipment: vi.fn(async () => []),
  createAlert: vi.fn(async (data) => ({ id: 1, ...data })),
  getActiveAlerts: vi.fn(async () => []),
  getQuotaTracking: vi.fn(async () => null),
  updateQuotaTracking: vi.fn(async () => ({})),
}));

function createMockContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@example.com",
      role: "admin",
      loginMethod: "manus",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {} as any,
    res: {} as any,
  };
}

describe("tRPC Procedures", () => {
  let caller: any;

  beforeEach(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  describe("Shipment Management", () => {
    it("should create a new shipment", async () => {
      const result = await caller.shipments.create({
        shipmentNumber: "SHIP-001",
        millId: 1,
        exporterId: 1,
        volumeTonnes: 100,
        harvestDate: new Date(),
      });

      expect(result).toBeDefined();
      expect(result.id).toBe(1);
    });

    it("should retrieve a shipment by ID", async () => {
      const result = await caller.shipments.getById({ id: 1 });
      expect(result).toBeDefined();
      expect(result.shipmentNumber).toBe("SHIP-001");
    });

    it("should list shipments", async () => {
      const result = await caller.shipments.list({
        limit: 50,
        offset: 0,
      });

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Lab Results Analyst Agent", () => {
    it("should submit lab results with EVOO classification", async () => {
      const result = await caller.lab.submitResults({
        shipmentId: 1,
        freeAcidity: 0.5,
        peroxideValue: 15,
        uvAbsorptionK232: 1.5,
        uvAbsorptionK270: 0.12,
      });

      expect(result).toBeDefined();
      expect(result.gradeClassification).toBe("Extra_Virgin");
      expect(result.passStatus).toBe("pass");
    });

    it("should classify oil as failed when acidity exceeds threshold", async () => {
      const result = await caller.lab.submitResults({
        shipmentId: 1,
        freeAcidity: 3.0,
        peroxideValue: 25,
      });

      expect(result.gradeClassification).toBe("Lampante");
      expect(result.passStatus).toBe("fail");
    });
  });

  describe("Dashboard KPIs", () => {
    it("should retrieve dashboard KPIs", async () => {
      const result = await caller.dashboard.getKpis();

      expect(result).toBeDefined();
      expect(result.activeShipments).toBeGreaterThanOrEqual(0);
      expect(result.complianceStatus).toBeDefined();
      expect(result.quotaUsage).toBeDefined();
      expect(result.quotaUsage.limit).toBe(56700);
    });
  });
});
