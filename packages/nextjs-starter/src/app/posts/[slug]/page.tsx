import { notFound } from 'next/navigation';
import { getPostBySlug, getPostSlugs } from '@/lib/services/content';

export const revalidate = 60;

interface Props { params: { slug: string } }

export async function generateStaticParams() {
  try {
    const slugs = await getPostSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  try {
    const post = await getPostBySlug(params.slug);
    if (!post) return {};

    const title = post.headlessFields?.seoTitle ?? post.title;
    const description =
      post.headlessFields?.seoDescription ?? post.excerpt.replace(/<[^>]*>/g, '');
    const images = post.headlessFields?.ogImage
      ? [post.headlessFields.ogImage]
      : post.featuredImage?.node.sourceUrl
        ? [post.featuredImage.node.sourceUrl]
        : undefined;

    return {
      title,
      description,
      openGraph: { title, description, images },
      alternates: post.canonicalUrl ? { canonical: post.canonicalUrl } : undefined,
    };
  } catch {
    return {};
  }
}

export default async function PostPage({ params }: Props) {
  let post = null;

  try {
    post = await getPostBySlug(params.slug);
  } catch {
    post = null;
  }

  if (!post) notFound();

  const subtitle = post.headlessFields?.subtitle;
  const readingTime = post.headlessFields?.readingTime;

  return (
    <article className="container article">
      <h1>{post.title}</h1>
      {subtitle ? <p className="article__subtitle">{subtitle}</p> : null}
      <p className="article__meta">
        {new Date(post.date).toLocaleDateString()}
        {readingTime ? ` · ${readingTime} min read` : ''}
        {post.author?.node ? (
          <>
            {' · '}
            <a href={`/author/${post.author.node.slug}`}>{post.author.node.name}</a>
          </>
        ) : null}
      </p>
      <div dangerouslySetInnerHTML={{ __html: post.content ?? '' }} />
    </article>
  );
}
