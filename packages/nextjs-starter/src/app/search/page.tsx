import { PostCard } from '@/components/posts/PostCard';
import { SearchForm } from '@/components/search/SearchForm';
import { searchPosts } from '@/lib/services/content';

export const revalidate = 60;

interface Props {
  searchParams: { q?: string };
}

export async function generateMetadata({ searchParams }: Props) {
  const q = searchParams.q?.trim();
  return q ? { title: `Search: ${q}` } : { title: 'Search' };
}

export default async function SearchPage({ searchParams }: Props) {
  const query = searchParams.q?.trim() ?? '';
  const posts = query ? await searchPosts(query) : [];

  return (
    <section className="container">
      <div className="hero">
        <h1>Search</h1>
        <SearchForm initialQuery={query} />
      </div>
      {query ? (
        posts.length ? (
          <div className="post-grid">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <p className="muted">No posts found for &ldquo;{query}&rdquo;.</p>
        )
      ) : (
        <p className="muted">Enter a keyword to search published posts.</p>
      )}
    </section>
  );
}
