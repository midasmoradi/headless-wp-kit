import { notFound } from 'next/navigation';
import { getPageBySlug, getPageSlugs } from '@/lib/services/content';

export const revalidate = 60;

interface Props { params: { slug: string } }

export async function generateStaticParams() {
  try {
    const slugs = await getPageSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  try {
    const page = await getPageBySlug(params.slug);
    return page ? { title: page.title } : {};
  } catch {
    return {};
  }
}

export default async function CmsPage({ params }: Props) {
  let page = null;

  try {
    page = await getPageBySlug(params.slug);
  } catch {
    page = null;
  }

  if (!page) notFound();

  const fields = page.headlessFields;

  return (
    <article className="container article">
      {fields?.heroTitle ? <p style={{ color: 'var(--accent)' }}>{fields.heroTitle}</p> : null}
      <h1>{page.title}</h1>
      {fields?.heroSubtitle ? <p className="article__meta">{fields.heroSubtitle}</p> : null}
      <div dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}
