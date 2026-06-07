import { describe, it, expect, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

// Mock all database functions
vi.mock("./db", () => ({
  createShipment: vi.fn(),
  getShipmentById: vi.fn(),
  listShipments: vi.fn(),
  createMill: vi.fn(),
  getMills: vi.fn(),
  createExporter: vi.fn(),
  getExporters: vi.fn(),
  createComplianceDocument: vi.fn(),
  getComplianceDocumentsByShipment: vi.fn(),
  createLabResult: vi.fn(),
  getLabResultsByShipment: vi.fn(),
  createLogistics: vi.fn(),
  getLogisticsByShipment: vi.fn(),
  createAgentWorkflow: vi.fn(),
  getAgentWorkflowsByShipment: vi.fn(),
  createAlert: vi.fn(),
  getActiveAlerts: vi.fn(),
  getQuotaTracking: vi.fn(),
  updateQuotaTracking: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: any[] } {
  const clearedCookies: any[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: any) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

describe("Shipment Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a new shipment", async () => {
    const mockShipment = {
      id: 1,
      shipmentNumber: "SHIP-2026-001",
      millId: 1,
      exporterId: 1,
      volumeTonnes: 100,
      harvestDate: new Date("2026-01-15"),
      status: "draft",
      destinationPort: "Port of Rades",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createShipment).mockResolvedValue(mockShipment as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shipments.create({
      shipmentNumber: "SHIP-2026-001",
      millId: 1,
      exporterId: 1,
      volumeTonnes: 100,
      harvestDate: new Date("2026-01-15"),
    });

    expect(result.shipmentNumber).toBe("SHIP-2026-001");
    expect(result.volumeTonnes).toBe(100);
    expect(result.status).toBe("draft");
  });

  it("lists shipments", async () => {
    const mockShipments = [
      { id: 1, shipmentNumber: "SHIP-2026-001", volumeTonnes: 100, status: "draft" },
      { id: 2, shipmentNumber: "SHIP-2026-002", volumeTonnes: 150, status: "in_transit" },
    ];

    vi.mocked(db.listShipments).mockResolvedValue(mockShipments as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.shipments.list({
      limit: 10,
      offset: 0,
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
});

describe("Compliance Auditor Agent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uploads a compliance document", async () => {
    const mockDoc = {
      id: 1,
      shipmentId: 1,
      documentType: "EUR.1",
      documentNumber: "EUR-2026-001",
      status: "submitted",
      storageUrl: "https://storage.example.com/doc.pdf",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createComplianceDocument).mockResolvedValue(mockDoc as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.compliance.uploadDocument({
      shipmentId: 1,
      documentType: "EUR.1",
      documentNumber: "EUR-2026-001",
      storageUrl: "https://storage.example.com/doc.pdf",
      storageKey: "doc-key-123",
      expiryDate: new Date("2027-01-15"),
    });

    expect(result.documentType).toBe("EUR.1");
    expect(result.status).toBe("submitted");
  });

  it("retrieves compliance documents for a shipment", async () => {
    const mockDocs = [
      { id: 1, documentType: "EUR.1", status: "validated" },
      { id: 2, documentType: "ONH_authorization", status: "submitted" },
    ];

    vi.mocked(db.getComplianceDocumentsByShipment).mockResolvedValue(mockDocs as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.compliance.getDocuments({
      shipmentId: 1,
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
});

describe("Lab Results Analyst Agent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits lab results with EVOO classification", async () => {
    const mockResult = {
      id: 1,
      shipmentId: 1,
      freeAcidity: 0.5,
      peroxideValue: 15,
      gradeClassification: "Extra_Virgin",
      passStatus: "pass",
      testDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createLabResult).mockResolvedValue(mockResult as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.lab.submitResults({
      shipmentId: 1,
      freeAcidity: 0.5,
      peroxideValue: 15,
      uvAbsorptionK232: 1.8,
      uvAbsorptionK270: 0.15,
      sensorySummary: "Excellent quality",
    });

    expect(result.gradeClassification).toBe("Extra_Virgin");
    expect(result.passStatus).toBe("pass");
  });

  it("classifies failed lab results correctly", async () => {
    const mockResult = {
      id: 1,
      shipmentId: 1,
      freeAcidity: 3.0,
      peroxideValue: 25,
      gradeClassification: "Lampante",
      passStatus: "fail",
      testDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createLabResult).mockResolvedValue(mockResult as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.lab.submitResults({
      shipmentId: 1,
      freeAcidity: 3.0,
      peroxideValue: 25,
      uvAbsorptionK232: 3.0,
      uvAbsorptionK270: 0.3,
      sensorySummary: "Quality issues",
    });

    expect(result.gradeClassification).toBe("Lampante");
    expect(result.passStatus).toBe("fail");
  });

  it("retrieves lab results for a shipment", async () => {
    const mockResults = [
      { id: 1, gradeClassification: "Extra_Virgin", passStatus: "pass" },
    ];

    vi.mocked(db.getLabResultsByShipment).mockResolvedValue(mockResults as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.lab.getResults({
      shipmentId: 1,
    });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Logistics Coordinator Agent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates shipment tracking", async () => {
    const mockTracking = {
      id: 1,
      shipmentId: 1,
      transportRoute: "Sfax → Port of Rades",
      carrierName: "Mediterranean Shipping",
      vesselName: "MS Olive Oil Express",
      containerNumber: "CONT-2026-001",
      status: "scheduled",
      destinationPort: "Port of Rades",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createLogistics).mockResolvedValue(mockTracking as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.logistics.createTracking({
      shipmentId: 1,
      transportRoute: "Sfax → Port of Rades",
      carrierName: "Mediterranean Shipping",
      vesselName: "MS Olive Oil Express",
      containerNumber: "CONT-2026-001",
      departureDate: new Date("2026-01-20"),
      estimatedArrivalDate: new Date("2026-01-25"),
    });

    expect(result.destinationPort).toBe("Port of Rades");
    expect(result.status).toBe("scheduled");
  });

  it("retrieves logistics tracking for a shipment", async () => {
    const mockTracking = [
      { id: 1, status: "scheduled", destinationPort: "Port of Rades" },
    ];

    vi.mocked(db.getLogisticsByShipment).mockResolvedValue(mockTracking as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.logistics.getTracking({
      shipmentId: 1,
    });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Manager Agent Orchestration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an agent workflow", async () => {
    const mockWorkflow = {
      id: 1,
      shipmentId: 1,
      workflowType: "compliance_audit",
      assignedAgent: "Compliance_Auditor_Agent",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createAgentWorkflow).mockResolvedValue(mockWorkflow as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.manager.createWorkflow({
      shipmentId: 1,
      workflowType: "compliance_audit",
      assignedAgent: "Compliance_Auditor_Agent",
    });

    expect(result.workflowType).toBe("compliance_audit");
    expect(result.status).toBe("pending");
  });

  it("escalates an issue to Manager Agent", async () => {
    const mockEscalation = {
      id: 1,
      shipmentId: 1,
      workflowType: "escalation",
      assignedAgent: "Manager_Agent",
      status: "escalated",
      escalationReason: "Lab test failed",
      resolutionSuggestion: "Re-test after adjustment",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createAgentWorkflow).mockResolvedValue(mockEscalation as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.manager.escalate({
      shipmentId: 1,
      reason: "Lab test failed",
      suggestion: "Re-test after adjustment",
    });

    expect(result.workflowType).toBe("escalation");
    expect(result.assignedAgent).toBe("Manager_Agent");
    expect(result.status).toBe("escalated");
  });
});

describe("Mill Registry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a new mill", async () => {
    const mockMill = {
      id: 1,
      name: "Mill Al-Arz",
      location: "Sfax",
      governorate: "Sfax",
      onhCertificationNumber: "ONH-2026-001",
      onhCertificationStatus: "active",
      seasonalCapacityTonnes: 500,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createMill).mockResolvedValue(mockMill as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mills.create({
      name: "Mill Al-Arz",
      location: "Sfax",
      governorate: "Sfax",
      onhCertificationNumber: "ONH-2026-001",
      seasonalCapacityTonnes: 500,
    });

    expect(result.name).toBe("Mill Al-Arz");
    expect(result.onhCertificationStatus).toBe("active");
  });

  it("lists mills", async () => {
    const mockMills = [
      { id: 1, name: "Mill Al-Arz", onhCertificationStatus: "active" },
      { id: 2, name: "Mill Sfax", onhCertificationStatus: "active" },
    ];

    vi.mocked(db.getMills).mockResolvedValue(mockMills as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.mills.list();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
});

describe("Exporter Registry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a new exporter", async () => {
    const mockExporter = {
      id: 1,
      name: "Tunisian Olive Exports Ltd",
      registrationNumber: "REG-2026-001",
      licenseStatus: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createExporter).mockResolvedValue(mockExporter as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.exporters.create({
      name: "Tunisian Olive Exports Ltd",
      registrationNumber: "REG-2026-001",
    });

    expect(result.name).toBe("Tunisian Olive Exports Ltd");
    expect(result.licenseStatus).toBe("active");
  });

  it("lists exporters", async () => {
    const mockExporters = [
      { id: 1, name: "Exporter 1", licenseStatus: "active" },
      { id: 2, name: "Exporter 2", licenseStatus: "active" },
    ];

    vi.mocked(db.getExporters).mockResolvedValue(mockExporters as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.exporters.list();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
});

describe("Alerts & Notifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an alert", async () => {
    const mockAlert = {
      id: 1,
      shipmentId: 1,
      alertType: "compliance_violation",
      severity: "critical",
      title: "EUR.1 Certificate Missing",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    vi.mocked(db.createAlert).mockResolvedValue(mockAlert as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.alerts.create({
      shipmentId: 1,
      alertType: "compliance_violation",
      severity: "critical",
      title: "EUR.1 Certificate Missing",
    });

    expect(result.alertType).toBe("compliance_violation");
    expect(result.severity).toBe("critical");
    expect(result.status).toBe("active");
  });

  it("retrieves active alerts", async () => {
    const mockAlerts = [
      { id: 1, alertType: "compliance_violation", severity: "critical", status: "active" },
      { id: 2, alertType: "lab_test_failed", severity: "warning", status: "active" },
    ];

    vi.mocked(db.getActiveAlerts).mockResolvedValue(mockAlerts as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.alerts.getActive();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
  });
});

describe("Quota Tracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retrieves quota tracking for a season", async () => {
    const mockQuota = [
      {
        id: 1,
        season: "2025-2026",
        dutyFreeLimitTonnes: "56700",
        usedTonnes: "10000",
        remainingTonnes: "46700",
        percentageUsed: "17.6",
      },
    ];

    vi.mocked(db.getQuotaTracking).mockResolvedValue(mockQuota as any);

    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.quota.get({
      season: "2025-2026",
    });

    expect(Array.isArray(result)).toBe(true);
    expect(result[0].dutyFreeLimitTonnes).toBe("56700");
  });
});

describe("Authentication", () => {
  it("logs out a user", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result.success).toBe(true);
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options.maxAge).toBe(-1);
  });

  it("retrieves current user info", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeDefined();
    expect(result?.id).toBe(1);
    expect(result?.email).toBe("test@example.com");
    expect(result?.role).toBe("admin");
  });
});
