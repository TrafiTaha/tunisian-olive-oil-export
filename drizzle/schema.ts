import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "exporter", "lab_technician", "logistics"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Mills table - olive oil production facilities
export const mills = mysqlTable("mills", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  governorate: varchar("governorate", { length: 100 }),
  onhCertificationNumber: varchar("onhCertificationNumber", { length: 100 }).notNull().unique(),
  onhCertificationStatus: mysqlEnum("onhCertificationStatus", ["active", "pending", "expired", "suspended"]).default("active").notNull(),
  seasonalCapacityTonnes: decimal("seasonalCapacityTonnes", { precision: 10, scale: 2 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  iotSensorIds: json("iotSensorIds").$type<string[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Mill = typeof mills.$inferSelect;
export type InsertMill = typeof mills.$inferInsert;

// Exporters table - companies exporting olive oil
export const exporters = mysqlTable("exporters", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  registrationNumber: varchar("registrationNumber", { length: 100 }).notNull().unique(),
  licenseStatus: mysqlEnum("licenseStatus", ["active", "pending", "expired", "suspended"]).default("active").notNull(),
  licenseExpiryDate: timestamp("licenseExpiryDate"),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  address: text("address"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Exporter = typeof exporters.$inferSelect;
export type InsertExporter = typeof exporters.$inferInsert;

// Shipments table - olive oil export batches
export const shipments = mysqlTable("shipments", {
  id: int("id").autoincrement().primaryKey(),
  shipmentNumber: varchar("shipmentNumber", { length: 50 }).notNull().unique(),
  millId: int("millId").notNull(),
  exporterId: int("exporterId").notNull(),
  volumeTonnes: decimal("volumeTonnes", { precision: 10, scale: 2 }).notNull(),
  harvestDate: timestamp("harvestDate").notNull(),
  extractionDate: timestamp("extractionDate"),
  status: mysqlEnum("status", ["draft", "harvest_certified", "in_production", "testing", "compliance_review", "ready_for_shipment", "in_transit", "port_delivery", "completed", "failed"]).default("draft").notNull(),
  destinationPort: varchar("destinationPort", { length: 100 }).default("Port of Rades").notNull(),
  expectedDeliveryDate: timestamp("expectedDeliveryDate"),
  actualDeliveryDate: timestamp("actualDeliveryDate"),
  dutyFreeQuotaUsed: boolean("dutyFreeQuotaUsed").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Shipment = typeof shipments.$inferSelect;
export type InsertShipment = typeof shipments.$inferInsert;

// Compliance documents table
export const complianceDocuments = mysqlTable("complianceDocuments", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  documentType: mysqlEnum("documentType", ["EUR.1", "ONH_authorization", "Cahier_des_Charges", "Phytosanitary_Certificate", "Health_Certificate", "other"]).notNull(),
  documentNumber: varchar("documentNumber", { length: 100 }),
  status: mysqlEnum("status", ["pending", "submitted", "validated", "rejected", "expired"]).default("pending").notNull(),
  validationNotes: text("validationNotes"),
  storageKey: varchar("storageKey", { length: 255 }),
  storageUrl: varchar("storageUrl", { length: 500 }),
  expiryDate: timestamp("expiryDate"),
  uploadedAt: timestamp("uploadedAt").defaultNow(),
  validatedAt: timestamp("validatedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComplianceDocument = typeof complianceDocuments.$inferSelect;
export type InsertComplianceDocument = typeof complianceDocuments.$inferInsert;

// Lab results table
export const labResults = mysqlTable("labResults", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  testDate: timestamp("testDate").defaultNow().notNull(),
  freeAcidity: decimal("freeAcidity", { precision: 5, scale: 3 }),
  peroxideValue: decimal("peroxideValue", { precision: 5, scale: 2 }),
  uvAbsorptionK232: decimal("uvAbsorptionK232", { precision: 5, scale: 3 }),
  uvAbsorptionK270: decimal("uvAbsorptionK270", { precision: 5, scale: 3 }),
  deltaK: decimal("deltaK", { precision: 5, scale: 3 }),
  fattyAcidProfile: json("fattyAcidProfile").$type<Record<string, number>>(),
  sensorySummary: text("sensorySummary"),
  gradeClassification: mysqlEnum("gradeClassification", ["Extra_Virgin", "Virgin", "Refined", "Lampante", "pending"]).default("pending").notNull(),
  passStatus: mysqlEnum("passStatus", ["pass", "fail", "pending", "retest_required"]).default("pending").notNull(),
  failureReason: text("failureReason"),
  labTechnicianId: int("labTechnicianId"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LabResult = typeof labResults.$inferSelect;
export type InsertLabResult = typeof labResults.$inferInsert;

// Logistics table - shipment transport tracking
export const logistics = mysqlTable("logistics", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  transportRoute: text("transportRoute"),
  carrierName: varchar("carrierName", { length: 255 }),
  vesselName: varchar("vesselName", { length: 255 }),
  containerNumber: varchar("containerNumber", { length: 50 }),
  departureDate: timestamp("departureDate"),
  estimatedArrivalDate: timestamp("estimatedArrivalDate"),
  actualArrivalDate: timestamp("actualArrivalDate"),
  currentLocation: varchar("currentLocation", { length: 255 }),
  status: mysqlEnum("status", ["scheduled", "in_transit", "at_port", "delivered", "delayed", "alert"]).default("scheduled").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Logistic = typeof logistics.$inferSelect;
export type InsertLogistic = typeof logistics.$inferInsert;

// IoT Sensors table - real-time monitoring data
export const iotSensors = mysqlTable("iotSensors", {
  id: int("id").autoincrement().primaryKey(),
  sensorId: varchar("sensorId", { length: 100 }).notNull().unique(),
  millId: int("millId"),
  shipmentId: int("shipmentId"),
  sensorType: mysqlEnum("sensorType", ["temperature", "humidity", "tank_level", "acidity", "peroxide", "other"]).notNull(),
  currentValue: decimal("currentValue", { precision: 10, scale: 3 }),
  unit: varchar("unit", { length: 50 }),
  status: mysqlEnum("status", ["online", "offline", "error", "maintenance"]).default("online").notNull(),
  lastReading: timestamp("lastReading"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IotSensor = typeof iotSensors.$inferSelect;
export type InsertIotSensor = typeof iotSensors.$inferInsert;

// Agent workflows table - tracks Manager Agent orchestration
export const agentWorkflows = mysqlTable("agentWorkflows", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId").notNull(),
  workflowType: mysqlEnum("workflowType", ["compliance_audit", "lab_analysis", "logistics_coordination", "escalation"]).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "failed", "escalated"]).default("pending").notNull(),
  assignedAgent: mysqlEnum("assignedAgent", ["Compliance_Auditor_Agent", "Lab_Results_Analyst_Agent", "Logistics_Coordinator_Agent", "Manager_Agent"]).notNull(),
  feedbackLoop: text("feedbackLoop"),
  escalationReason: text("escalationReason"),
  resolutionSuggestion: text("resolutionSuggestion"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AgentWorkflow = typeof agentWorkflows.$inferSelect;
export type InsertAgentWorkflow = typeof agentWorkflows.$inferInsert;

// Alerts table - system notifications
export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  shipmentId: int("shipmentId"),
  alertType: mysqlEnum("alertType", ["compliance_violation", "lab_test_failed", "sensor_offline", "quota_threshold", "shipment_delay", "document_missing", "other"]).notNull(),
  severity: mysqlEnum("severity", ["info", "warning", "critical"]).default("info").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["active", "acknowledged", "resolved"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

// Quota tracking table - EU duty-free tonnage management
export const quotaTracking = mysqlTable("quotaTracking", {
  id: int("id").autoincrement().primaryKey(),
  season: varchar("season", { length: 20 }).notNull().unique(),
  dutyFreeLimitTonnes: decimal("dutyFreeLimitTonnes", { precision: 10, scale: 2 }).default("56700").notNull(),
  usedTonnes: decimal("usedTonnes", { precision: 10, scale: 2 }).default("0").notNull(),
  remainingTonnes: decimal("remainingTonnes", { precision: 10, scale: 2 }),
  percentageUsed: decimal("percentageUsed", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type QuotaTracking = typeof quotaTracking.$inferSelect;
export type InsertQuotaTracking = typeof quotaTracking.$inferInsert;