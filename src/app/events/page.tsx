import { redirect } from "next/navigation";
import { getEventPolicy } from "@/lib/events/event-policy";
import { EventsIndex } from "@/components/events/EventsIndex";
import { eventRegistry } from "@/lib/events/event-registry";
import { buildEventsIndexMetadata } from "@/lib/events/event-metadata";

export const dynamic = "force-static";
export const metadata = buildEventsIndexMetadata();
export default function EventsPage() {
  if (getEventPolicy().production) redirect("/");
  return <EventsIndex active={eventRegistry.list("active")} archived={eventRegistry.list("archived")} />;
}
