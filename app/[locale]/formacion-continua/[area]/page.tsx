import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AreaProgramasClient } from '@/components/features/formacion-continua/AreaProgramasClient';
import {
  FORMACION_AREA_COLORS,
  isFormacionAreaSlug,
  type FormacionAreaSlug,
} from '@/lib/formacion/areas';
import '@/components/features/formacion-continua/formacion-continua.css';

type Props = {
  params: Promise<{ area: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  const t = await getTranslations('formacionContinua');
  if (!isFormacionAreaSlug(area)) {
    return { title: t('metaTitle') };
  }
  return {
    title: `${t(`areas.${area}.name`)} | ${t('metaTitle')}`,
    description: t(`areas.${area}.description`),
  };
}

export default async function FormacionAreaPage({ params }: Props) {
  const { area: areaParam } = await params;
  if (!isFormacionAreaSlug(areaParam)) notFound();
  const area = areaParam as FormacionAreaSlug;

  const t = await getTranslations('formacionContinua');
  const color = FORMACION_AREA_COLORS[area].solid;

  return (
    <PublicLayout>
      <div className="fc-page">
        <section
          className="fc-area-banner"
          style={{ background: color }}
          aria-labelledby="fc-area-title"
        >
          <div className="fc-area-banner-inner">
            <nav className="fc-breadcrumb" aria-label="Breadcrumb">
              <Link href="/formacion-continua">{t('breadcrumbRoot')}</Link>
              <span aria-hidden="true"> › </span>
              <span>{t(`areas.${area}.name`)}</span>
            </nav>
            <h1 id="fc-area-title" className="fc-area-banner-title">
              {t(`areas.${area}.name`)}
            </h1>
            <p className="fc-area-banner-desc">{t(`areas.${area}.description`)}</p>
          </div>
        </section>

        <section className="fc-area-main">
          <AreaProgramasClient area={area} />
        </section>

        <section className="fc-area-help">
          <div className="fc-area-help-inner">
            <h2 className="fc-area-help-title">{t('helpTitle')}</h2>
            <p className="fc-area-help-text">{t('helpText')}</p>
            <Link href="/contacto" className="fc-btn fc-btn-primary">
              {t('contactCta')}
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
