import { notFound } from 'next/navigation';
import { PostCard } from '@/components/posts/PostCard';
import { getAuthorBySlug, getAuthorSlugs } from '@/lib/services/content';

export const revalidate = 60;

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  try {
    const slugs = await getAuthorSlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  try {
    const author = await getAuthorBySlug(params.slug);
    return author ? { title: author.name, description: author.description ?? undefined } : {};
  } catch {
    return {};
  }
}

export default async function AuthorPage({ params }: Props) {
  let author = null;

  try {
    author = await getAuthorBySlug(params.slug);
  } catch {
    author = null;
  }

  if (!author) notFound();

  return (
    <section className="container">
      <div className="hero">
        <h1>{author.name}</h1>
        {author.description ? <p>{author.description}</p> : null}
      </div>
      <div className="post-grid">
        {author.posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
