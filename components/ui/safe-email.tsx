'use client';

import React, { useSyncExternalStore } from 'react';
import { SITE_CONFIG } from '@/config/site';

interface SafeEmailProps {
  className?: string;
  label?: string;
}

const emptySubscribe = () => () => undefined;

/**
 * Renders the contact email client-side from split parts so static HTML scrapers
 * cannot trivially harvest a plain mailto link.
 */
export function SafeEmail({ className, label }: SafeEmailProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!isClient) {
    return (
      <span className={className}>
        {SITE_CONFIG.contactEmailParts.user} [at] {SITE_CONFIG.contactEmailParts.domain}
      </span>
    );
  }

  const address = `${SITE_CONFIG.contactEmailParts.user}@${SITE_CONFIG.contactEmailParts.domain}`;
  return (
    <a href={`mailto:${address}`} className={className}>
      {label ?? address}
    </a>
  );
}
