import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  Calendar,
  CalendarClock,
  ChevronDown,
  Phone,
  Mail,
  Lock,
  UserCheck,
} from 'lucide-react';
import { GhlFormEmbed } from './GhlFormEmbed';
import { WhatsAppFloatingButton } from './WhatsAppFloatingButton';
import { CookieConsentBanner } from '../components/CookieConsentBanner';
import { openCookiePreferences } from '../utils/cookieConsent';
import { initMetaPixelIfConsented } from '../utils/metaPixel';
import { initMetricool } from '../utils/metricool';
import {
  trackAcaFormExpandInteraction,
  trackAcaCalendarClickInteraction,
} from '../utils/acaInteractionTracking';
import {
  useAcaEnrollmentPhase,
  getAcaEnrollmentCopy,
} from '../utils/acaEnrollmentDates';

const BOOKING_URL = 'https://eversafefinancial.com/book';
const LOGO_URL =
  'https://res.cloudinary.com/drghl4bjl/image/upload/f_auto,q_auto/v1783574808/eversafe-financial-isotype-full-color_gjverm.png';
const ADVISOR_PHOTO_URL =
  'https://res.cloudinary.com/drghl4bjl/image/upload/q_auto/f_auto/v1781560568/mary-rivera-licensed-insurance-advisor-eversafe-financial.jpg_hgybkk.jpg';

export const AcaLandingPage: React.FC = () => {
  // Language resolution: URL param > localStorage > default 'en'
  const [lang, setLang] = useState<'en' | 'es'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang')?.toLowerCase();
      if (urlLang === 'es' || urlLang === 'en') {
        return urlLang;
      }
      const saved = localStorage.getItem('esf_preferred_lang')?.toLowerCase();
      if (saved === 'es' || saved === 'en') {
        return saved as 'en' | 'es';
      }
    }
    return 'en';
  });

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [isMobileFormOpen, setIsMobileFormOpen] = useState(false);
  const [advisorImgError, setAdvisorImgError] = useState(false);
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(min-width: 768px)').matches;
    }
    return true;
  });

  const formPanelRef = useRef<HTMLDivElement | null>(null);

  // Initialize analytics: Meta Pixel (consent-gated) and Metricool (cookieless web traffic tracker)
  useEffect(() => {
    initMetaPixelIfConsented();
    initMetricool();
  }, []);

  // Sync document title, description, and html lang attribute dynamically
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.documentElement.lang = lang === 'es' ? 'es-US' : 'en-US';

    const pageTitle =
      lang === 'es'
        ? '¿Buscas seguro médico para 2027? | Eversafe Financial'
        : 'Looking for health insurance in 2027? | Eversafe Financial';

    const pageDesc =
      lang === 'es'
        ? 'Conoce tus opciones y posibles subsidios. Asesoría gratuita con Eversafe Financial.'
        : 'Explore your coverage options and potential savings. Free guidance with Eversafe Financial.';

    document.title = pageTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', pageDesc);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);
  }, [lang]);

  // Handle language switch while preserving UTM and query parameters
  const switchLanguage = (newLang: 'en' | 'es') => {
    if (newLang === lang) return;
    setLang(newLang);

    if (typeof window !== 'undefined') {
      localStorage.setItem('esf_preferred_lang', newLang);
      const url = new URL(window.location.href);
      url.searchParams.set('lang', newLang);
      window.history.replaceState({}, '', url.toString());
    }
  };

  // Sync responsive breakpoint (>= 768px) so tablet/desktop always shows GHL form expanded
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const updateMatch = () => setIsDesktopOrTablet(mq.matches);
    updateMatch();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', updateMatch);
      return () => mq.removeEventListener('change', updateMatch);
    }
    mq.addListener(updateMatch);
    return () => mq.removeListener(updateMatch);
  }, []);

  const isFormExpanded = isDesktopOrTablet || isMobileFormOpen;

  // Keep collapsed mobile form subtree non-focusable without unmounting the iframe
  useEffect(() => {
    if (formPanelRef.current) {
      formPanelRef.current.inert = !isFormExpanded;
    }
    if (isFormExpanded && typeof window !== 'undefined') {
      const t1 = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      const t2 = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 320);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
  }, [isFormExpanded]);

  const handleToggleMobileForm = () => {
    const nextOpen = !isMobileFormOpen;
    setIsMobileFormOpen(nextOpen);

    if (nextOpen) {
      trackAcaFormExpandInteraction(lang);
      if (typeof window !== 'undefined') {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.requestAnimationFrame(() => {
          window.setTimeout(() => {
            const panel = formPanelRef.current;
            if (panel) {
              const headerOffset = 64;
              const targetTop = Math.max(
                0,
                panel.getBoundingClientRect().top + window.scrollY - headerOffset
              );
              window.scrollTo({
                top: targetTop,
                behavior: prefersReduced ? 'auto' : 'smooth',
              });
            }
          }, 40);
        });
      }
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const isEs = lang === 'es';
  const enrollmentPhase = useAcaEnrollmentPhase();
  const enrollmentCopy = getAcaEnrollmentCopy(enrollmentPhase, lang);

  const briefBenefits = isEs
    ? [
        'Orientación gratuita',
        'Opciones de cobertura y posibles subsidios',
        'Atención en español e inglés',
      ]
    : [
        'Free guidance',
        'Coverage options and potential savings',
        'English and Spanish support',
      ];

  const faqItems = [
    {
      q: isEs
        ? '¿Tiene algún costo recibir esta orientación?'
        : 'Does this guidance cost anything?',
      a: isEs
        ? 'No. La orientación de Eversafe Financial es 100% gratuita para ti. Las primas las fijan las aseguradoras conforme a la ley federal y no pagas cargos adicionales.'
        : 'No. Eversafe Financial’s guidance is 100% free of charge to you. Monthly premiums are set by insurance carriers under federal law with no extra advisory fee.',
    },
    {
      q: isEs
        ? '¿Cómo se determinan los posibles subsidios?'
        : 'How are potential savings determined?',
      a: isEs
        ? 'Los créditos fiscales para primas y reducciones de costos dependen del tamaño del hogar, código postal e ingresos anuales estimados según las pautas oficiales de ACA.'
        : 'Premium tax credits and cost-sharing reductions depend on household size, ZIP code, and estimated annual income under official ACA federal guidelines.',
    },
    {
      q: isEs
        ? '¿Puedo revisar si participan mis médicos actuales?'
        : 'Can I check if my current doctors are in-network?',
      a: isEs
        ? 'Sí. Durante la conversación verificamos las redes médicas (HMO o PPO) de los planes disponibles para revisar si tus doctores y hospitales participan.'
        : 'Yes. During your conversation, we review available plan networks (HMO or PPO) to check whether your preferred doctors and hospitals participate.',
    },
    {
      q: isEs
        ? '¿Qué sucede después de enviar el formulario?'
        : 'What happens after I submit the form?',
      a: isEs
        ? 'Mary Rivera o un miembro autorizado de Eversafe Financial revisará tu solicitud y se comunicará contigo para resolver tus dudas y mostrarte tus opciones disponibles.'
        : 'Mary Rivera or an authorized member of Eversafe Financial will review your request and follow up to answer your questions and walk through available options.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0D1B2E] flex flex-col font-sans overflow-x-clip selection:bg-[#8C49B1]/20 selection:text-[#8C49B1]">
      {/* 1. COMPACT HEADER (3-zone clean structure, mobile-first height) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="https://eversafefinancial.com/"
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1] rounded-lg"
            title="Eversafe Financial"
          >
            <img
              src={LOGO_URL}
              alt="Eversafe Financial"
              referrerPolicy="no-referrer"
              className="h-7 sm:h-8 w-auto object-contain shrink-0"
            />
            <span className="font-extrabold text-[15px] sm:text-lg tracking-tight text-[#0D1B2E] leading-none font-display whitespace-nowrap shrink-0">
              Eversafe <span className="text-[#8C49B1]">Financial</span>
            </span>
          </a>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <a
              href="https://eversafefinancial.com/"
              className="hidden sm:inline-flex items-center text-xs font-semibold text-slate-600 hover:text-[#8C49B1] transition-colors whitespace-nowrap shrink-0"
            >
              {isEs ? 'Web principal' : 'Main website'}
            </a>

            {/* Compact Language Switcher */}
            <div
              className="inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/80 text-xs font-bold shrink-0"
              role="group"
              aria-label={isEs ? 'Selector de idioma' : 'Language selector'}
            >
              <button
                type="button"
                onClick={() => switchLanguage('en')}
                className={`px-2.5 py-1.5 min-h-[32px] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-[#8C49B1] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0D1B2E]'
                }`}
                aria-pressed={lang === 'en'}
                aria-label="Switch to English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => switchLanguage('es')}
                className={`px-2.5 py-1.5 min-h-[32px] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'es'
                    ? 'bg-[#8C49B1] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0D1B2E]'
                }`}
                aria-pressed={lang === 'es'}
                aria-label="Cambiar a Español"
              >
                ES
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 2. FIRST-SCREEN HERO & CONVERSION BLOCK */}
      <main className="flex-1">
        <section className="relative pt-3 pb-10 sm:pt-6 md:pt-8 lg:pt-10 md:pb-14 bg-hero-pattern">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-4 sm:gap-6 lg:gap-x-10 lg:gap-y-4 items-start">
              {/* HERO INTRO (Always 1st on Mobile & Top-Left on Desktop) */}
              <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1 flex flex-col justify-center">
                <p className="text-[11px] sm:text-xs font-bold tracking-[0.12em] uppercase text-[#8C49B1] mb-1.5 sm:mb-2">
                  ACA / OBAMACARE 2027
                </p>

                <h1 className="text-[26px] sm:text-4xl lg:text-[42px] font-extrabold text-[#0D1B2E] tracking-tight leading-[1.12] mb-2 sm:mb-3 font-display text-balance max-w-xl">
                  {isEs ? (
                    <>
                      ¿Buscas seguro médico para{' '}
                      <span className="text-[#8C49B1]">2027</span>?
                    </>
                  ) : (
                    <>
                      Looking for health insurance in{' '}
                      <span className="text-[#8C49B1]">2027</span>?
                    </>
                  )}
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-slate-600 leading-snug mb-2.5 sm:mb-4 max-w-xl">
                  {isEs
                    ? 'Conoce tus opciones y posibles subsidios. Asesoría gratuita.'
                    : 'Explore your coverage options and potential savings. Free guidance.'}
                </p>

                {/* Short Date Notice (America/New_York phased schedule; hidden after Feb 1, 2027 5:00 a.m. ET) */}
                {enrollmentCopy && (
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#8C49B1]/[0.06] border border-[#8C49B1]/15 text-xs font-medium text-[#0D1B2E] w-fit max-w-full">
                    <CalendarClock className="w-3.5 h-3.5 text-[#8C49B1] shrink-0" aria-hidden="true" />
                    <span>{enrollmentCopy.heroNotice}</span>
                  </div>
                )}
              </div>

              {/* RIGHT CONTACT COLUMN / MOBILE FIRST-SCREEN ACTIONS + COLLAPSIBLE GHL FORM */}
              <div
                id="contact-action-block"
                className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 w-full scroll-mt-16"
              >
                <div className="lg:sticky lg:top-20">
                  {/* MOBILE ONLY (< 768px): Two Conversion Buttons Above Form */}
                  <div className="md:hidden flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleToggleMobileForm}
                      aria-expanded={isMobileFormOpen}
                      aria-controls="ghl-form-panel"
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#8C49B1] text-white font-bold text-[15px] shadow-md shadow-[#8C49B1]/20 hover:bg-[#733194] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1] focus-visible:ring-offset-2 transition-all cursor-pointer"
                    >
                      <span>
                        {isEs ? 'Solicitar orientación gratuita' : 'Get Free Guidance'}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isMobileFormOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <a
                      href={BOOKING_URL}
                      onClick={() =>
                        trackAcaCalendarClickInteraction(lang, 'mobile_hero_secondary')
                      }
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white border-[1.5px] border-[#8C49B1] text-[#8C49B1] font-semibold text-[15px] hover:bg-[#8C49B1]/5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1] focus-visible:ring-offset-2 transition-all"
                    >
                      <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isEs ? 'Agendar directamente' : 'Book an Appointment'}
                      </span>
                    </a>
                  </div>

                  {/* SINGLE GHL FORM PANEL:
                      - Mobile (< 768px): Collapsed initially, expands directly below the two buttons (no duplicate CTA below).
                      - Desktop & Tablet (>= 768px): Expanded by default. */}
                  <div
                    id="ghl-form-panel"
                    ref={formPanelRef}
                    aria-hidden={!isFormExpanded}
                    className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out scroll-mt-16 md:grid-rows-[1fr] md:opacity-100 md:pointer-events-auto md:mt-0 ${
                      isMobileFormOpen
                        ? 'grid-rows-[1fr] opacity-100 mt-3.5'
                        : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
                    }`}
                  >
                    <div className="overflow-hidden min-h-0">
                      <GhlFormEmbed lang={lang} />
                    </div>
                  </div>
                </div>
              </div>

              {/* LEFT COLUMN LOWER CONTENT (3rd on Mobile after buttons/form; Row 2 Left on Desktop) */}
              <div className="lg:col-span-7 lg:col-start-1 lg:row-start-2 flex flex-col gap-4 sm:gap-5 pt-1 lg:pt-0">
                {/* DESKTOP/TABLET (>= 768px): Compact Direct Booking Block (not repeated elsewhere in left column or on mobile) */}
                <div className="hidden md:flex items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-white border border-[#8C49B1]/15 shadow-xs">
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[#0D1B2E] leading-snug">
                      {isEs
                        ? '¿Prefieres agendar directamente?'
                        : 'Prefer to schedule directly?'}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {isEs
                        ? 'Habla con una asesora y revisa tus opciones de Obamacare 2027.'
                        : 'Speak with a licensed insurance advisor and explore your Obamacare 2027 coverage options.'}
                    </p>
                  </div>

                  <a
                    href={BOOKING_URL}
                    onClick={() => trackAcaCalendarClickInteraction(lang, 'desktop_left_cta')}
                    className="shrink-0 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border-[1.5px] border-[#8C49B1] text-[#8C49B1] font-semibold text-xs sm:text-sm whitespace-nowrap hover:bg-[#8C49B1]/5 hover:border-[#733194] hover:text-[#733194] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1] focus-visible:ring-offset-2 transition-all"
                  >
                    <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isEs ? 'Agendar directamente' : 'Book an Appointment'}
                    </span>
                  </a>
                </div>

                {/* 3 BRIEF BENEFITS (Replaces 4 bulky cards for rapid mobile/desktop scanning) */}
                <div className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5">
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                    {briefBenefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-4 h-4 text-[#00C2A8] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-[13px] font-semibold text-[#0D1B2E] leading-snug">
                          {benefit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* ESSENTIAL ACA DATES (America/New_York phased schedule; hidden after Feb 1, 2027 5:00 a.m. ET) */}
                {enrollmentCopy && (
                  <div className="rounded-2xl bg-white/80 border border-slate-200/70 px-4 py-3.5 sm:px-5">
                    {enrollmentCopy.deadlineTitle && enrollmentCopy.deadlineDesc ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 text-xs">
                        <div>
                          <p className="font-bold text-[#8C49B1]">
                            {enrollmentCopy.openEnrollmentTitle}
                          </p>
                          <p className="font-semibold text-[#0D1B2E] mt-0.5 tabular-nums">
                            {enrollmentCopy.openEnrollmentDates}
                          </p>
                          <p className="text-slate-600 mt-0.5 leading-normal">
                            {enrollmentCopy.openEnrollmentDesc}
                          </p>
                        </div>
                        <div className="pt-2.5 sm:pt-0 sm:pl-5">
                          <p className="font-bold text-[#8C49B1]">
                            {enrollmentCopy.deadlineTitle}
                          </p>
                          <p className="text-slate-600 mt-0.5 leading-normal">
                            {enrollmentCopy.deadlineDesc}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs">
                        <p className="font-bold text-[#8C49B1]">
                          {enrollmentCopy.openEnrollmentTitle}
                        </p>
                        <p className="font-semibold text-[#0D1B2E] mt-0.5 tabular-nums">
                          {enrollmentCopy.openEnrollmentDates}
                        </p>
                        <p className="text-slate-600 mt-0.5 leading-normal">
                          {enrollmentCopy.openEnrollmentDesc}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* LICENSED ADVISOR AUTHORITY BLOCK (Subtle, private agency positioning, no decorative pulsing dots) */}
                <div className="rounded-2xl bg-white/80 border border-slate-200/70 p-4 sm:px-5 flex items-center gap-4">
                  {!advisorImgError ? (
                    <img
                      src={ADVISOR_PHOTO_URL}
                      alt="Mary Rivera — Licensed Insurance Advisor at Eversafe Financial"
                      referrerPolicy="no-referrer"
                      onError={() => setAdvisorImgError(true)}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-[#8C49B1]/10 text-[#8C49B1] flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      <UserCheck className="w-6 h-6" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0D1B2E] leading-tight">
                      Mary Rivera
                    </p>
                    <p className="text-xs font-semibold text-[#8C49B1] mt-0.5">
                      {isEs
                        ? 'Asesora de seguros autorizada · Eversafe Financial'
                        : 'Licensed Insurance Advisor · Eversafe Financial'}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 leading-normal">
                      {isEs
                        ? 'Agencia privada independiente. Orientación clara en inglés y español sin costo de asesoría.'
                        : 'Independent private insurance agency. Clear guidance in English and Spanish at no advisory cost.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. CONCISE FREQUENTLY ASKED QUESTIONS */}
        <section className="py-8 md:py-10 bg-white border-t border-slate-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0D1B2E] font-display mb-4 text-center">
              {isEs ? 'Preguntas frecuentes' : 'Frequently Asked Questions'}
            </h2>

            <div className="space-y-2.5">
              {faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#FAFBFD] border border-slate-200/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(idx)}
                    aria-expanded={openFaq === idx}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 font-semibold text-xs sm:text-sm text-[#0D1B2E] hover:text-[#8C49B1] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        openFaq === idx ? 'rotate-180 text-[#8C49B1]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-3.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed border-t border-slate-200/60 pt-2.5">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. MANDATORY COMPLIANCE & PRIVATE ADVISORY DISCLOSURE */}
        <section className="py-6 bg-[#FAFBFD] border-t border-slate-100 text-[11px] text-slate-600 leading-relaxed">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="p-4 rounded-xl bg-white border border-slate-200/80 flex items-start gap-2.5">
              <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[#0D1B2E]">
                  {isEs
                    ? 'Aviso Legal y de Cumplimiento'
                    : 'Regulatory & Compliance Disclosure'}
                </p>
                <p>
                  {isEs
                    ? 'Eversafe Financial es una agencia de seguros privada e independiente. No somos un sitio gubernamental ni estamos afiliados con HealthCare.gov, CMS ni entidades estatales o federales. La información aquí presentada es de carácter general.'
                    : 'Eversafe Financial is a private, independent insurance agency. We are not a government portal and are not affiliated with, endorsed by, or part of HealthCare.gov, CMS, or any state or federal government entity. Information provided is for general guidance.'}
                </p>
                <p>
                  {isEs
                    ? 'La elegibilidad para planes de salud y créditos fiscales de prima está sujeta a las pautas oficiales vigentes y a los datos verificados en la solicitud oficial.'
                    : 'Eligibility for health plans and premium tax credits is subject to applicable official guidelines and verified applicant information on the official enrollment platform.'}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 5. MINIMAL FOOTER (extra bottom clearance for floating WhatsApp button) */}
      <footer className="bg-[#0D1B2E] text-white pt-8 pb-24 sm:pb-14 border-t border-[#162a43] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5 pb-5 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <img
                src={LOGO_URL}
                alt="Eversafe Financial"
                referrerPolicy="no-referrer"
                className="h-7 w-auto brightness-0 invert opacity-90"
              />
              <span className="font-extrabold text-sm tracking-tight text-white font-display">
                Eversafe <span className="text-[#00C2A8]">Financial</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-slate-300">
              <a
                href="tel:+17273596196"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#00C2A8]" aria-hidden="true" />
                <span className="tabular-nums">+1 (727) 359-6196</span>
              </a>
              <a
                href="mailto:mary@eversafefinancial.com"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#00C2A8]" aria-hidden="true" />
                <span>mary@eversafefinancial.com</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-slate-300">
              <a
                href="https://eversafefinancial.com/#privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors underline-offset-4 hover:underline"
              >
                {isEs ? 'Privacidad' : 'Privacy Policy'}
              </a>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <a
                href="https://eversafefinancial.com/#terms-of-service"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors underline-offset-4 hover:underline"
              >
                {isEs ? 'Términos' : 'Terms of Service'}
              </a>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="hover:text-white transition-colors underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white rounded cursor-pointer"
              >
                {isEs ? 'Preferencias de cookies' : 'Cookie Preferences'}
              </button>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <a
                href="https://eversafefinancial.com/"
                className="hover:text-white transition-colors underline-offset-4 hover:underline"
              >
                {isEs ? 'Web Principal' : 'Main Website'}
              </a>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400 text-[11px] text-center sm:text-left">
            <p>© 2026 Eversafe Financial LLC. All rights reserved.</p>
            <p>
              {isEs
                ? 'Agencia de seguros privada independiente · Mary Rivera, Licensed Insurance Advisor'
                : 'Independent private insurance agency · Mary Rivera, Licensed Insurance Advisor'}
            </p>
          </div>
        </div>
      </footer>

      {/* Discrete Floating WhatsApp Action */}
      <WhatsAppFloatingButton lang={lang} isFormOpenOnMobile={isMobileFormOpen} />

      {/* Existing Cookie Consent Management Banner & Preferences Modal */}
      <CookieConsentBanner lang={lang} />
    </div>
  );
};
