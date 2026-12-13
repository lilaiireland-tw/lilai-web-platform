import { notFound } from "next/navigation";
import { EventPage } from "@/components/events/EventPage";
import { eventRegistry } from "@/lib/events/event-registry";
import { buildEventMetadata } from "@/lib/events/event-metadata";

export const dynamic = "force-static";

export function generateMetadata() {
  const registration = eventRegistry.resolve("december-departure-2026");
  if (!registration) notFound();
  return buildEventMetadata(registration.event);
}

export default function DecemberDeparturePage() {
  const registration = eventRegistry.resolve("december-departure-2026");
  if (!registration) notFound();
  return <EventPage registration={registration} />;
}
