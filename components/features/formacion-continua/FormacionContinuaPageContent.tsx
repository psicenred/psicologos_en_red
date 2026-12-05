import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { NetworkIllustration } from '@/components/features/formacion-continua/NetworkIllustration';
import { OfertaEducativaSection } from '@/components/features/formacion-continua/OfertaEducativaSection';
import './formacion-continua.css';

const PILLAR_KEYS = ['01', '02', '03', '04'] as const;

export async function FormacionContinuaPageContent() {
  const t = await getTranslations('formacionContinua');

  return (
    <div className="fc-page">
      <section className="fc-hero" aria-labelledby="fc-hero-title">
        <div className="fc-hero-inner">
          <div className="fc-hero-copy">
            <p className="fc-eyebrow">{t('heroEyebrow')}</p>
            <h1 id="fc-hero-title" className="fc-hero-title">
              {t('heroTitle')}
            </h1>
            <p className="fc-hero-slogan">{t('heroSlogan')}</p>
            <p className="fc-hero-desc">{t('heroDesc')}</p>
            <div className="fc-hero-actions">
              <a href="#oferta-areas" className="fc-btn fc-btn-primary">
                {t('ctaExplore')}
              </a>
              <a href="#fc-compromiso" className="fc-btn fc-btn-outline">
                {t('ctaLearnMore')}
              </a>
            </div>
          </div>
          <div className="fc-hero-visual" aria-hidden="true">
            <NetworkIllustration className="fc-hero-network" />
          </div>
        </div>
      </section>

      <section
        id="fc-compromiso"
        className="fc-compromiso"
        aria-labelledby="fc-compromiso-title"
      >
        <div className="fc-compromiso-inner">
          <div className="fc-compromiso-left">
            <p className="fc-eyebrow">{t('commitmentLabel')}</p>
            <h2 id="fc-compromiso-title" className="fc-compromiso-title">
              {t('commitmentTitle')}
            </h2>
          </div>
          <div className="fc-compromiso-right">
            <p
              className="fc-compromiso-text"
              dangerouslySetInnerHTML={{ __html: t.raw('commitmentBody') }}
            />
          </div>
        </div>
      </section>

      <section className="fc-direccion" aria-label={t('directorName')}>
        <div className="fc-direccion-inner">
          {/* Lucy Contreras */}
          <article className="fc-quote-block">
            <div className="fc-quote-photo">
              <div className="fc-quote-photo-arch">
                <Image
                  src="/images/lucy-sin-fondo.png"
                  alt={t('directorPhotoAlt')}
                  width={420}
                  height={520}
                  className="fc-quote-photo-img"
                />
              </div>
            </div>
            <div className="fc-quote-body">
              <div className="fc-quote-mark" aria-hidden="true">
                “
              </div>
              <p
                className="fc-quote-text"
                dangerouslySetInnerHTML={{ __html: t.raw('directorQuote') }}
              />
              <footer className="fc-quote-footer">
                <cite className="fc-quote-name">{t('directorName')}</cite>
                <span className="fc-quote-role">{t('directorRole')}</span>
              </footer>
            </div>
          </article>

          {/* Dr. Edgardo Mota Carrillo */}
          <article className="fc-quote-block fc-quote-block-reverse">
            <div className="fc-quote-photo">
              {/* TODO: reemplazar placeholder con foto de Dr. Edgardo Mota Carrillo */}
              <div
                className="fc-quote-photo-arch fc-quote-photo-placeholder"
                role="img"
                aria-label={t('coordinatorPhotoAlt')}
              />
            </div>
            <div className="fc-quote-body">
              <div className="fc-quote-mark" aria-hidden="true">
                “
              </div>
              <p className="fc-quote-text">{t('coordinatorQuote')}</p>
              <footer className="fc-quote-footer">
                <cite className="fc-quote-name">{t('coordinatorName')}</cite>
                <span className="fc-quote-role">{t('coordinatorRole')}</span>
              </footer>
            </div>
          </article>
        </div>
      </section>

      <section className="fc-pilares" aria-labelledby="fc-pilares-title">
        <div className="fc-pilares-header">
          <p className="fc-eyebrow fc-eyebrow-center">{t('pillarsLabel')}</p>
          <h2 id="fc-pilares-title" className="fc-pilares-title">
            {t('pillarsTitle')}
          </h2>
        </div>
        <div className="fc-pilares-grid">
          {PILLAR_KEYS.map((key) => (
            <article key={key} className="fc-pilar">
              <span className="fc-pilar-num" aria-hidden="true">
                {key}
              </span>
              <h3 className="fc-pilar-title">{t(`pillars.${key}.title`)}</h3>
              <p className="fc-pilar-text">{t(`pillars.${key}.text`)}</p>
            </article>
          ))}
        </div>
      </section>

      <OfertaEducativaSection />
    </div>
  );
}
