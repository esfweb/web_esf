import React, { useEffect, useState } from 'react';
import { getCookieConsent } from '../utils/cookieConsent';
import { trackAcaWhatsAppClickInteraction } from '../utils/acaInteractionTracking';

interface WhatsAppFloatingButtonProps {
  lang: 'en' | 'es';
  isFormOpenOnMobile?: boolean;
}

const WHATSAPP_NUMBER = '17273596196';

export const WhatsAppFloatingButton: React.FC<WhatsAppFloatingButtonProps> = ({
  lang,
  isFormOpenOnMobile = false,
}) => {
  const [cookieBannerVisible, setCookieBannerVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return getCookieConsent() === null;
  });

  const [hasScrolled, setHasScrolled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.scrollY > 24;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setCookieBannerVisible(getCookieConsent() === null);

    const handleConsentChange = () => {
      setCookieBannerVisible(false);
    };

    window.addEventListener('esf_cookie_consent_changed', handleConsentChange);
    return () => {
      window.removeEventListener('esf_cookie_consent_changed', handleConsentChange);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleScroll = () => {
      const y = window.scrollY;
      setHasScrolled((prev) => {
        if (!prev && y > 24) return true;
        if (prev && y <= 12) return false;
        return prev;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const isEs = lang === 'es';
  const label = isEs ? '¿Tienes preguntas?' : 'Have questions?';
  const prefilledMessage = isEs
    ? 'Hola, tengo algunas preguntas sobre mis opciones de Obamacare 2027.'
    : 'Hi, I have a few questions about my Obamacare 2027 coverage options.';

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(prefilledMessage)}`;

  const ariaLabel = isEs
    ? '¿Tienes preguntas? Escribir por WhatsApp a Eversafe Financial'
    : 'Have questions? Chat with Eversafe Financial on WhatsApp';

  const isCompactMobile = hasScrolled || isFormOpenOnMobile;

  return (
    <div
      className={`fixed right-[max(0.75rem,env(safe-area-inset-right))] sm:right-[max(1.25rem,env(safe-area-inset-right))] z-40 transition-all duration-200 ${
        cookieBannerVisible
          ? 'bottom-[180px] min-[390px]:bottom-[152px] sm:bottom-[140px] md:bottom-[104px]'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6'
      }`}
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onClick={() => trackAcaWhatsAppClickInteraction(lang)}
        className={`group inline-flex items-center justify-center h-12 rounded-full bg-white text-[#0D1B2E] border border-slate-200/90 shadow-[0_8px_24px_rgba(13,27,46,0.14)] hover:border-[#25D366]/60 hover:shadow-[0_12px_28px_rgba(13,27,46,0.18)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C49B1] focus-visible:ring-offset-2 transition-all duration-200 ${
          isCompactMobile
            ? 'w-12 px-0 gap-0 md:w-auto md:pl-2 md:pr-4 md:gap-2.5'
            : 'w-auto pl-2 pr-3.5 gap-2 md:pl-2 md:pr-4 md:gap-2.5'
        }`}
      >
        <span className="w-8 h-8 rounded-full bg-[#25D366] flex items-center justify-center shrink-0 shadow-xs transition-transform duration-200 group-hover:scale-105">
          {/* Official WhatsApp Glyph */}
          <svg
            viewBox="0 0 32 32"
            className="w-[18px] h-[18px] fill-white"
            aria-hidden="true"
          >
            <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.353.615 4.651 1.784 6.678L2.667 29.333l6.815-1.787a13.28 13.28 0 0 0 6.522 1.72h.006c7.363 0 13.324-5.973 13.324-13.334 0-3.562-1.387-6.912-3.904-9.431a13.255 13.255 0 0 0-9.426-3.834Zm0 24.417h-.005a11.09 11.09 0 0 1-5.654-1.547l-.405-.24-4.205 1.103 1.123-4.101-.264-.42a11.073 11.073 0 0 1-1.698-5.908c0-6.122 4.983-11.104 11.111-11.104 2.966 0 5.754 1.157 7.85 3.255a11.033 11.033 0 0 1 3.251 7.855c0 6.123-4.983 11.107-11.104 11.107Zm6.091-8.321c-.334-.167-1.974-.974-2.28-1.085-.306-.112-.528-.167-.751.167-.222.334-.862 1.085-1.057 1.307-.194.223-.389.251-.723.084-.334-.167-1.409-.519-2.683-1.656-.991-.884-1.66-1.976-1.855-2.31-.194-.334-.021-.515.146-.681.15-.15.334-.39.5-.584.167-.195.223-.334.334-.557.111-.223.056-.418-.028-.584-.083-.167-.75-1.809-1.029-2.477-.271-.651-.546-.563-.751-.573-.194-.01-.417-.012-.64-.012-.222 0-.584.084-.89.418-.306.334-1.168 1.141-1.168 2.783 0 1.641 1.196 3.227 1.363 3.45.167.223 2.353 3.593 5.7 5.039.797.344 1.419.55 1.904.703.8.254 1.528.218 2.104.132.642-.096 1.974-.807 2.253-1.586.278-.779.278-1.447.195-1.586-.084-.14-.306-.223-.64-.39Z" />
          </svg>
        </span>
        <span
          className={`inline-block overflow-hidden whitespace-nowrap text-xs sm:text-[13px] font-semibold tracking-tight transition-all duration-200 ${
            isCompactMobile
              ? 'max-w-0 opacity-0 md:max-w-[220px] md:opacity-100'
              : 'max-w-[220px] opacity-100'
          }`}
        >
          {label}
        </span>
      </a>
    </div>
  );
};
