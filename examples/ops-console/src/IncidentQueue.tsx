import { Badge, Link, Text } from "@gemologic/sheen";
import { For } from "solid-js";
import { openIncidents } from "./lib/incidents.ts";

export function IncidentQueue() {
  return <section class="ops-queue" aria-label="Priority incidents">
    <h2>Priority incidents</h2>
    <For each={openIncidents.slice(0, 3)} fallback={<Text tone="muted">No open incidents</Text>}>{incident =>
      <Link href={`/incidents?incident=${incident.id}`} variant="quiet">
        <Badge tone={incident.severity === "SEV1" ? "danger" : incident.severity === "SEV2" ? "warning" : "neutral"}>{incident.severity}</Badge>
        <span>{incident.title}<small>{incident.id} · {incident.commander}</small></span>
        <span>{incident.status}</span>
      </Link>}
    </For>
  </section>;
}
