import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { FormacionContinuaPageContent } from '@/components/features/formacion-continua/FormacionContinuaPageContent';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('formacionContinua');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

export default function FormacionContinuaPage() {
  return (
    <PublicLayout>
      <FormacionContinuaPageContent />
    </PublicLayout>
  );
}
