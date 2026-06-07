import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Shipment queries
export async function createShipment(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shipments).values(data);
  return result;
}

export async function getShipmentById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(shipments).where(eq(shipments.id, id)).limit(1);
  return result[0];
}

export async function listShipments(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(shipments).limit(limit).offset(offset);
}

// Mill queries
export async function createMill(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(mills).values(data);
}

export async function getMills() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(mills);
}

// Exporter queries
export async function createExporter(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(exporters).values(data);
}

export async function getExporters() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(exporters);
}

// Compliance document queries
export async function createComplianceDocument(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(complianceDocuments).values(data);
}

export async function getComplianceDocumentsByShipment(shipmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(complianceDocuments).where(eq(complianceDocuments.shipmentId, shipmentId));
}

// Lab result queries
export async function createLabResult(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(labResults).values(data);
}

export async function getLabResultsByShipment(shipmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(labResults).where(eq(labResults.shipmentId, shipmentId));
}

// Logistics queries
export async function createLogistics(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(logistics).values(data);
}

export async function getLogisticsByShipment(shipmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(logistics).where(eq(logistics.shipmentId, shipmentId)).limit(1);
}

// Agent workflow queries
export async function createAgentWorkflow(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(agentWorkflows).values(data);
}

export async function getAgentWorkflowsByShipment(shipmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(agentWorkflows).where(eq(agentWorkflows.shipmentId, shipmentId));
}

// Alert queries
export async function createAlert(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(alerts).values(data);
}

export async function getActiveAlerts() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(alerts).where(eq(alerts.status, "active"));
}

// Quota tracking queries
export async function getQuotaTracking(season: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(quotaTracking).where(eq(quotaTracking.season, season)).limit(1);
}

export async function updateQuotaTracking(season: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.update(quotaTracking).set(data).where(eq(quotaTracking.season, season));
}

// Import all tables
import { shipments, mills, exporters, complianceDocuments, labResults, logistics, agentWorkflows, alerts, quotaTracking, iotSensors } from "../drizzle/schema";
