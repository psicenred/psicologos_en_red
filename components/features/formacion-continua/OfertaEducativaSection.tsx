import type { CSSProperties, ComponentType } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import {
  FORMACION_AREA_COLORS,
  FORMACION_AREA_SLUGS,
  type FormacionAreaSlug,
} from '@/lib/formacion/areas';
import {
  IconCerebro,
  IconCorazon,
  IconLibro,
  IconPortafolio,
} from '@/components/features/formacion-continua/AreaIcons';

const AREA_ICONS: Record<
  FormacionAreaSlug,
  ComponentType<{ className?: string }>
> = {
  psicologia: IconCerebro,
  educacion: IconLibro,
  empresas: IconPortafolio,
  'maternidad-y-crianza': IconCorazon,
};

export async function OfertaEducativaSection() {
  const t = await getTranslations('formacionContinua');

  return (
    <section
      id="oferta-areas"
      className="fc-oferta"
      aria-labelledby="fc-oferta-title"
    >
      <div className="fc-oferta-header">
        <p className="fc-eyebrow fc-eyebrow-center">{t('offerLabel')}</p>
        <h2 id="fc-oferta-title" className="fc-oferta-title">
          {t('offerTitle')}
        </h2>
        <p className="fc-oferta-sub">{t('offerSubtitle')}</p>
      </div>

      <div className="fc-areas-grid">
        {FORMACION_AREA_SLUGS.map((slug) => {
          const Icon = AREA_ICONS[slug];
          const colors = FORMACION_AREA_COLORS[slug];
          return (
            <Link
              key={slug}
              href={`/formacion-continua/${slug}`}
              className={`fc-area-card fc-area-card--${slug}`}
              style={
                {
                  '--fc-area-from': colors.from,
                  '--fc-area-to': colors.to,
                } as CSSProperties
              }
            >
              {/*
                TODO: foto de categoría (cover, centrada).
                Cuando exista: <img className="fc-area-card-photo" src="..." alt="" />
                Mientras tanto solo el degradado de color como placeholder.
              */}
              <div className="fc-area-card-bg" aria-hidden="true" />
              <div className="fc-area-card-overlay" aria-hidden="true" />
              <div className="fc-area-card-texture" aria-hidden="true" />
              <div className="fc-area-card-content">
                <Icon className="fc-area-card-icon" />
                <h3 className="fc-area-card-name">{t(`areas.${slug}.name`)}</h3>
                <span className="fc-area-card-cta">
                  {t('offerCta')}
                  <span className="fc-area-card-cta-arrow" aria-hidden="true">
                    {t('offerCtaArrow')}
                  </span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
