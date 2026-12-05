import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProgramaDetalleContent } from '@/components/features/formacion-continua/ProgramaDetalleContent';
import { isFormacionAreaSlug } from '@/lib/formacion/areas';
import { getProgramaBySlug } from '@/lib/formacion/get-programa';
import '@/components/features/formacion-continua/formacion-continua.css';

type Props = {
  params: Promise<{ locale: string; area: string; programa: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area, programa: slug } = await params;
  const t = await getTranslations('formacionContinua');

  if (!isFormacionAreaSlug(area)) {
    return { title: t('metaTitle') };
  }

  const programa = await getProgramaBySlug(area, slug);
  const title = programa?.titulo || slug;
  const description =
    programa?.descripcion_corta?.trim() || t('metaDescription');

  return {
    title: `${title} | ${t('metaTitle')}`,
    description,
  };
}

export default async function ProgramaDetallePage({ params }: Props) {
  const { locale, area: areaParam, programa: slug } = await params;
  if (!isFormacionAreaSlug(areaParam)) notFound();

  const programa = await getProgramaBySlug(areaParam, slug);
  if (!programa) notFound();

  return (
    <PublicLayout>
      <ProgramaDetalleContent
        area={areaParam}
        programa={programa}
        locale={locale}
      />
    </PublicLayout>
  );
}
