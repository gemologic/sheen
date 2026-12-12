import { hash32, pick, unit } from "./prng.ts";

const SEED = 0x1dc;
/** Fixed origin keeps the incident list identical on every server and client render. */
const ORIGIN = Date.UTC(2026, 10, 14, 18, 0, 0);
export const UPDATE_INTERVAL_MS = 15_000;

export type Severity = "SEV1" | "SEV2" | "SEV3";
export type IncidentStatus = "Investigating" | "Mitigated" | "Resolved";

export interface Incident {
  readonly id: string;
  readonly title: string;
  readonly service: string;
  readonly severity: Severity;
  readonly status: IncidentStatus;
  readonly commander: string;
  readonly startedAt: number;
}

export interface IncidentUpdate {
  readonly id: string;
  readonly at: number;
  readonly author: string;
  readonly message: string;
}

export interface IncidentDetail {
  readonly id: string;
  readonly revision: number;
  readonly updates: readonly IncidentUpdate[];
}

const services = ["Public API", "Identity", "Event pipeline", "Billing", "Search", "Webhook relay", "Exports", "Notification delivery"] as const;
const symptoms = ["elevated 5xx responses", "p99 latency regression", "queue backlog growth", "replication lag", "certificate expiry warnings", "partial region outage", "stale cache reads"] as const;
const people = ["Ada Lovelace", "Grace Hopper", "Margaret Hamilton", "Katherine Johnson", "Radia Perlman", "Barbara Liskov"] as const;
const messages = [
  "Paged the owning team and opened a bridge.",
  "Assigned a commander and confirmed the affected service.",
  "Shared the initial impact assessment with support.",
  "Compared affected requests with the previous release.",
  "Updated the incident brief with the latest samples.",
  "Reviewed mitigation options with the owning team.",
] as const;

function updateMessage(incident: Incident, serial: number, base: number): string {
  if (serial === base && incident.status === "Resolved") return "Verified recovery and closed the incident.";
  if (serial === base && incident.status === "Mitigated") return "Applied mitigation and started monitoring recovery.";
  if (serial <= base) return messages[serial - 1] ?? "Reviewed service health.";
  const sample = hash32(SEED + 7, serial);
  switch (serial % 4) {
    case 0: return `Checked ${incident.service} across ${3 + sample % 5} regions.`;
    case 1: return `Reviewed ${10 + sample % 90} recent request traces.`;
    case 2: return `Measured p99 latency of ${100 + sample % 250} ms.`;
    default: return `Counted ${1 + sample % 20} failed requests in the last 15 seconds.`;
  }
}

export const incidents: readonly Incident[] = Object.freeze(Array.from({ length: 48 }, (_, index): Incident => {
  const severityRoll = unit(SEED, index);
  const status: IncidentStatus = index < 4 ? "Investigating" : index < 9 ? "Mitigated" : "Resolved";
  return Object.freeze({
    id: `INC-${2400 - index}`,
    title: `${pick(services, SEED + 1, index)} ${pick(symptoms, SEED + 2, index)}`,
    service: pick(services, SEED + 1, index),
    severity: severityRoll < 0.15 ? "SEV1" : severityRoll < 0.5 ? "SEV2" : "SEV3",
    status,
    commander: pick(people, SEED + 3, index),
    startedAt: ORIGIN - index * 5_400_000 - (hash32(SEED + 4, index) % 3_600) * 1_000,
  });
}));

/** Investigations first, then mitigations. Preserve newest first within a severity. */
export const openIncidents = incidents.filter(incident => incident.status !== "Resolved")
  .sort((a, b) => a.status.localeCompare(b.status) || a.severity.localeCompare(b.severity));

export function findIncident(id: string): Incident | undefined {
  return incidents.find(incident => incident.id === id);
}

/** Open incidents gain one update per interval; resolved incidents are frozen at their final revision. */
export function incidentDetail(incident: Incident, nowMs: number): IncidentDetail {
  const index = incidents.indexOf(incident);
  const base = 3 + (hash32(SEED + 5, index) % 4);
  const live = incident.status === "Resolved" ? 0 : Math.max(0, Math.floor((nowMs - ORIGIN) / UPDATE_INTERVAL_MS));
  const revision = base + live;
  const visible = Math.min(revision, 40);
  const updates = Array.from({ length: visible }, (_, offset): IncidentUpdate => {
    const serial = revision - offset;
    const at = serial <= base ? incident.startedAt + serial * 420_000 : ORIGIN + (serial - base) * UPDATE_INTERVAL_MS;
    return { id: `${incident.id}-u${serial}`, at, author: pick(people, SEED + 6, index * 97 + serial), message: updateMessage(incident, serial, base) };
  });
  return { id: incident.id, revision, updates };
}

export function parseIncidentDetail(value: unknown): IncidentDetail {
  if (typeof value !== "object" || value === null || !("id" in value) || typeof value.id !== "string" || !("revision" in value) || typeof value.revision !== "number" || !("updates" in value) || !Array.isArray(value.updates)) throw new Error("Invalid incident detail");
  const updates = value.updates.map((item: unknown): IncidentUpdate => {
    if (typeof item !== "object" || item === null || !("id" in item) || typeof item.id !== "string" || !("at" in item) || typeof item.at !== "number"
      || !("author" in item) || typeof item.author !== "string" || !("message" in item) || typeof item.message !== "string") throw new Error("Invalid incident update");
    return { id: item.id, at: item.at, author: item.author, message: item.message };
  });
  return { id: value.id, revision: value.revision, updates };
}
