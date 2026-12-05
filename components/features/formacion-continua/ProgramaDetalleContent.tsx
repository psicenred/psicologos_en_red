import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import {
  FORMACION_AREA_COLORS,
  type FormacionAreaSlug,
} from '@/lib/formacion/areas';
import {
  parseDocentes,
  parseFaqs,
  parseTemario,
} from '@/lib/formacion/parse-detalle';
import type { DiplomadoPrograma } from '@/lib/formacion/types';
import { formacionWhatsAppHref } from '@/lib/formacion/whatsapp';

function formatInversion(value: number | null | undefined, locale: string) {
  if (value == null || Number.isNaN(Number(value))) return null;
  try {
    const amount = new Intl.NumberFormat(locale === 'en' ? 'en-MX' : 'es-MX', {
      maximumFractionDigits: 0,
    }).format(Number(value));
    return `$${amount}`;
  } catch {
    return `$${Number(value).toLocaleString('es-MX')}`;
  }
}

function isLikelyHtml(text: string) {
  return /<\/?[a-z][\s\S]*>/i.test(text);
}

export async function ProgramaDetalleContent({
  area,
  programa,
  locale,
}: {
  area: FormacionAreaSlug;
  programa: DiplomadoPrograma;
  locale: string;
}) {
  const t = await getTranslations('formacionContinua');
  const color = FORMACION_AREA_COLORS[area].solid;

  const temario = parseTemario(programa.temario);
  const docentes = parseDocentes(programa.docentes);
  const faqs = parseFaqs(programa.faqs);

  const descLarga = (programa.descripcion_larga || '').trim();
  const dirigido = (programa.dirigido_a || '').trim();
  const constancia =
    (programa.constancia || '').trim() || t('metaConstanciaDefault');
  const inversion = formatInversion(programa.inversion_mxn, locale);

  const enrollMsg =
    (programa.mensaje_whatsapp || '').trim() ||
    t('enrollWaDefault', { title: programa.titulo });
  const infoMsg = t('infoWaDefault', { title: programa.titulo });

  const enrollHref = formacionWhatsAppHref(enrollMsg);
  const infoHref = formacionWhatsAppHref(infoMsg);

  return (
    <div className="fc-page">
      <section
        className="fc-prog-banner"
        style={{ background: color }}
        aria-labelledby="fc-prog-title"
      >
        <div className="fc-prog-banner-inner">
          <nav className="fc-breadcrumb" aria-label="Breadcrumb">
            <Link href="/formacion-continua">{t('breadcrumbRoot')}</Link>
            <span aria-hidden="true"> › </span>
            <Link href={`/formacion-continua/${area}`}>
              {t(`areas.${area}.name`)}
            </Link>
            <span aria-hidden="true"> › </span>
            <span>{programa.titulo}</span>
          </nav>
          <h1 id="fc-prog-title" className="fc-prog-banner-title">
            {programa.titulo}
          </h1>
          {programa.descripcion_corta?.trim() ? (
            <p className="fc-prog-banner-desc">
              {programa.descripcion_corta.trim()}
            </p>
          ) : null}
        </div>
      </section>

      <div className="fc-prog-layout">
        <div className="fc-prog-main">
          <section className="fc-prog-section" aria-labelledby="fc-sec-desc">
            <h2 id="fc-sec-desc">{t('sectionDescription')}</h2>
            {descLarga ? (
              isLikelyHtml(descLarga) ? (
                <div
                  className="fc-prog-prose"
                  dangerouslySetInnerHTML={{ __html: descLarga }}
                />
              ) : (
                <p className="fc-prog-prose">{descLarga}</p>
              )
            ) : (
              <p className="fc-prog-placeholder">{t('sectionPlaceholder')}</p>
            )}
          </section>

          <section className="fc-prog-section" aria-labelledby="fc-sec-dir">
            <h2 id="fc-sec-dir">{t('sectionAudience')}</h2>
            {dirigido ? (
              isLikelyHtml(dirigido) ? (
                <div
                  className="fc-prog-prose"
                  dangerouslySetInnerHTML={{ __html: dirigido }}
                />
              ) : (
                <p className="fc-prog-prose">{dirigido}</p>
              )
            ) : (
              <p className="fc-prog-placeholder">{t('sectionPlaceholder')}</p>
            )}
          </section>

          <section className="fc-prog-section" aria-labelledby="fc-sec-tem">
            <h2 id="fc-sec-tem">{t('sectionSyllabus')}</h2>
            {temario.length > 0 ? (
              <ol className="fc-prog-temario">
                {temario.map((mod, i) => (
                  <li key={`${mod.titulo}-${i}`}>
                    <strong>{mod.titulo}</strong>
                    {mod.items && mod.items.length > 0 ? (
                      <ul>
                        {mod.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="fc-prog-placeholder">{t('sectionPlaceholder')}</p>
            )}
          </section>

          <section className="fc-prog-section" aria-labelledby="fc-sec-doc">
            <h2 id="fc-sec-doc">{t('sectionFaculty')}</h2>
            {docentes.length > 0 ? (
              <ul className="fc-prog-docentes">
                {docentes.map((d) => (
                  <li key={d.nombre}>
                    <strong>{d.nombre}</strong>
                    {d.rol ? <span className="fc-prog-doc-rol">{d.rol}</span> : null}
                    {d.bio ? <p>{d.bio}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="fc-prog-placeholder">{t('sectionPlaceholder')}</p>
            )}
          </section>

          <section className="fc-prog-section" aria-labelledby="fc-sec-faq">
            <h2 id="fc-sec-faq">{t('sectionFaqs')}</h2>
            {faqs.length > 0 ? (
              <div className="fc-prog-faqs">
                {faqs.map((f) => (
                  <details key={f.pregunta} className="fc-prog-faq">
                    <summary>{f.pregunta}</summary>
                    <p>{f.respuesta}</p>
                  </details>
                ))}
              </div>
            ) : (
              <p className="fc-prog-placeholder">{t('sectionPlaceholder')}</p>
            )}
          </section>
        </div>

        <aside className="fc-prog-aside">
          <div className="fc-prog-card">
            <dl className="fc-prog-facts">
              <div>
                <dt>{t('factStart')}</dt>
                <dd>{(programa.fecha_inicio || '').trim() || '—'}</dd>
              </div>
              <div>
                <dt>{t('metaDuracion')}</dt>
                <dd>{(programa.duracion || '').trim() || '—'}</dd>
              </div>
              <div>
                <dt>{t('metaModalidad')}</dt>
                <dd>{(programa.modalidad || '').trim() || '—'}</dd>
              </div>
              <div>
                <dt>{t('metaConstancia')}</dt>
                <dd>{constancia}</dd>
              </div>
              <div>
                <dt>{t('factInvestment')}</dt>
                <dd>
                  {inversion ? (
                    <>
                      {inversion}
                      <span className="fc-prog-mxn"> MXN</span>
                    </>
                  ) : (
                    t('factInvestmentPending')
                  )}
                </dd>
              </div>
            </dl>

            <div className="fc-prog-actions">
              <a
                href={enrollHref}
                className="fc-btn fc-btn-primary fc-prog-btn"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('ctaEnroll')}
              </a>
              <a
                href={infoHref}
                className="fc-btn fc-btn-outline fc-prog-btn"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('ctaRequestInfo')}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
