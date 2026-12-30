"use client";

import { Card } from "@tenfoot-stream/ui";
import Link from "next/link";
import type { ReactNode } from "react";

type LinkCardProps = { href: string; title: string; cover: ReactNode; detail?: string; className?: string };

/**
 * The library's Card, with the link of Next.js. The cover already shows the title, so only screen readers get it.
 * It has a file of its own because Next.js can't send Link from the server to a component in the browser.
 */
export function LinkCard(props: LinkCardProps) {
  return <Card linkAs={Link} hideTitle {...props} />;
}
