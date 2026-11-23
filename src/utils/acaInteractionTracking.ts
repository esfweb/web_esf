/**
 * Eversafe Financial - ACA 2027 Consent-Aware Interaction Tracking
 *
 * Privacy & Compliance Rules:
 * 1. Respects the existing Cookie Consent Manager (only runs when marketing/measurement consent is granted).
 * 2. Sends ZERO PII, ZERO health/medical data, and ZERO form responses.
 * 3. NEVER fires synthetic Meta Pixel 'Lead' events on button clicks (Lead conversions are strictly
 *    handled by verified form submissions / thank-you page rules).
 * 4. Does NOT modify or duplicate the Meta Pixel or Metricool instances.
 */

import { hasMarketingConsent } from './cookieConsent';

export type AcaInteractionType =
  | 'aca_primary_cta_expand_form'
  | 'aca_calendar_cta_click'
  | 'aca_whatsapp_cta_click';

export interface AcaInteractionEventDetail {
  action: AcaInteractionType;
  lang: 'en' | 'es';
  placement: string;
  timestamp: string;
}

declare global {
  interface Window {
    _esfAcaInteractions?: AcaInteractionEventDetail[];
  }
}

function recordSafeInteraction(
  action: AcaInteractionType,
  lang: 'en' | 'es',
  placement: string
): void {
  if (typeof window === 'undefined') return;
  if (!hasMarketingConsent()) return;

  const detail: AcaInteractionEventDetail = {
    action,
    lang,
    placement,
    timestamp: new Date().toISOString(),
  };

  try {
    if (!Array.isArray(window._esfAcaInteractions)) {
      window._esfAcaInteractions = [];
    }
    window._esfAcaInteractions.push(detail);

    window.dispatchEvent(
      new CustomEvent<AcaInteractionEventDetail>('esf_aca_interaction', {
        detail,
      })
    );
  } catch {
    // Fail safely without blocking navigation or UI state
  }
}

/**
 * Records opening the mobile consultation form accordion.
 */
export function trackAcaFormExpandInteraction(lang: 'en' | 'es'): void {
  recordSafeInteraction('aca_primary_cta_expand_form', lang, 'mobile_hero_primary');
}

/**
 * Records clicks toward the /book scheduling page.
 */
export function trackAcaCalendarClickInteraction(
  lang: 'en' | 'es',
  placement: 'mobile_hero_secondary' | 'desktop_left_cta'
): void {
  recordSafeInteraction('aca_calendar_cta_click', lang, placement);
}

/**
 * Records clicks toward the direct WhatsApp wa.me link.
 */
export function trackAcaWhatsAppClickInteraction(lang: 'en' | 'es'): void {
  recordSafeInteraction('aca_whatsapp_cta_click', lang, 'floating_bottom_right');
}
