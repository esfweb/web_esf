import { useEffect, useState } from 'react';

export type AcaEnrollmentPhase = 'jan_deadline' | 'feb_deadline' | 'closed';

/**
 * Official CMS ACA 2027 Open Enrollment cutoffs in America/New_York (EST, UTC-5):
 * - Until Dec 23, 2026 at 5:00 a.m. ET -> Dec 22 deadline (Jan 1 coverage) + Open Enrollment through Jan 31, 2027.
 * - From Dec 23, 2026 at 5:00 a.m. ET until Feb 1, 2027 at 5:00 a.m. ET -> Jan 31 deadline (Feb 1 coverage) only.
 * - From Feb 1, 2027 at 5:00 a.m. ET onward -> Hide expired promotional banner and date notices.
 *
 * Source: https://content.govdelivery.com/accounts/USCMSHIM/bulletins/4367295
 */
export const ACA_JAN_CUTOFF_MS = Date.parse('2026-12-23T05:00:00-05:00');
export const ACA_FEB_CUTOFF_MS = Date.parse('2027-02-01T05:00:00-05:00');

const MAX_TIMEOUT_MS = 2_147_483_647;

export function getAcaEnrollmentPhase(nowMs: number = Date.now()): AcaEnrollmentPhase {
  if (nowMs < ACA_JAN_CUTOFF_MS) return 'jan_deadline';
  if (nowMs < ACA_FEB_CUTOFF_MS) return 'feb_deadline';
  return 'closed';
}

export function useAcaEnrollmentPhase(): AcaEnrollmentPhase {
  const [phase, setPhase] = useState<AcaEnrollmentPhase>(() => getAcaEnrollmentPhase());

  useEffect(() => {
    let timer: number | undefined;

    const scheduleNextCheck = () => {
      const now = Date.now();
      const currentPhase = getAcaEnrollmentPhase(now);
      setPhase(currentPhase);

      const nextCutoffMs =
        currentPhase === 'jan_deadline'
          ? ACA_JAN_CUTOFF_MS
          : currentPhase === 'feb_deadline'
            ? ACA_FEB_CUTOFF_MS
            : null;

      if (nextCutoffMs === null) return;

      const delay = nextCutoffMs - now;
      if (delay <= 0) {
        timer = window.setTimeout(scheduleNextCheck, 0);
        return;
      }

      const waitMs = delay > MAX_TIMEOUT_MS ? MAX_TIMEOUT_MS : delay + 250;
      timer = window.setTimeout(scheduleNextCheck, waitMs);
    };

    scheduleNextCheck();

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return phase;
}

export interface AcaEnrollmentCopy {
  homeBadge: string;
  heroNotice: string;
  openEnrollmentTitle: string;
  openEnrollmentDates: string;
  openEnrollmentDesc: string;
  deadlineTitle: string | null;
  deadlineDesc: string | null;
}

export function getAcaEnrollmentCopy(
  phase: AcaEnrollmentPhase,
  lang: 'en' | 'es'
): AcaEnrollmentCopy | null {
  if (phase === 'closed') return null;

  const isEs = lang === 'es';

  if (phase === 'jan_deadline') {
    return {
      homeBadge: isEs
        ? '¡Inscripción ACA 2027 extendida! Revisa tus opciones de cobertura.'
        : 'ACA 2027 Open Enrollment Extended! Explore your coverage options.',
      heroNotice: isEs
        ? '¿Buscas cobertura desde enero? Inscríbete hasta el 22 de diciembre.'
        : 'Looking for January coverage? Enroll by December 22.',
      openEnrollmentTitle: isEs ? 'Inscripción Abierta 2027' : '2027 Open Enrollment',
      openEnrollmentDates: isEs ? '1 nov. 2026 – 31 ene. 2027' : 'Nov 1, 2026 – Jan 31, 2027',
      openEnrollmentDesc: isEs
        ? 'Periodo general para inscribirte, renovar o cambiar de plan.'
        : 'General window to enroll, renew, or change your plan.',
      deadlineTitle: isEs ? 'Cobertura desde enero' : 'January 1 Coverage Start',
      deadlineDesc: isEs
        ? 'Inscríbete hasta el 22 de diciembre de 2026 para iniciar cobertura el 1 de enero de 2027 (sujeto a completar la inscripción y el primer pago).'
        : 'Enroll by December 22, 2026 for coverage starting January 1, 2027 (subject to completed enrollment and first payment).',
    };
  }

  // phase === 'feb_deadline' (no references to January 1 coverage)
  return {
    homeBadge: isEs
      ? '¡Inscripción ACA 2027 extendida! Revisa tus opciones de cobertura.'
      : 'ACA 2027 Open Enrollment Extended! Explore your coverage options.',
    heroNotice: isEs
      ? 'Inscríbete hasta el 31 de enero para cobertura desde el 1 de febrero.'
      : 'Enroll by January 31 for coverage starting February 1.',
    openEnrollmentTitle: isEs ? 'Inscripción Abierta 2027' : '2027 Open Enrollment',
    openEnrollmentDates: isEs ? 'Hasta el 31 de enero de 2027' : 'Through January 31, 2027',
    openEnrollmentDesc: isEs
      ? 'Inscríbete hasta el 31 de enero de 2027 para iniciar cobertura el 1 de febrero de 2027 (sujeto a completar la inscripción y el primer pago).'
      : 'Enroll by January 31, 2027 for coverage starting February 1, 2027 (subject to completed enrollment and first payment).',
    deadlineTitle: null,
    deadlineDesc: null,
  };
}
