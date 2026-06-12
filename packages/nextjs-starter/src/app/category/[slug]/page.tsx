import { notFound } from 'next/navigation';
import { PostCard } from '@/components/posts/PostCard';
import { getCategoryBySlug, getCategorySlugs } from '@/lib/services/content';

export const revalidate = 60;

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  try {
    const slugs = await getCategorySlugs();
    return slugs.map((slug) => ({ slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props) {
  try {
    const category = await getCategoryBySlug(params.slug);
    return category
      ? { title: category.name, description: category.description ?? undefined }
      : {};
  } catch {
    return {};
  }
}

export default async function CategoryPage({ params }: Props) {
  let category = null;

  try {
    category = await getCategoryBySlug(params.slug);
  } catch {
    category = null;
  }

  if (!category) notFound();

  return (
    <section className="container">
      <div className="hero">
        <h1>{category.name}</h1>
        {category.description ? <p>{category.description}</p> : null}
      </div>
      <div className="post-grid">
        {category.posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
