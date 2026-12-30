import { startMonitoring } from "@/lib/monitoring";

// Next.js runs this file in the browser, before the page starts to respond.
startMonitoring(process.env.NEXT_PUBLIC_SENTRY_DSN);
