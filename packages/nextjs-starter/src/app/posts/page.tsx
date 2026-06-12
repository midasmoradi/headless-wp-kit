import { PostCard } from '@/components/posts/PostCard';
import { getPosts } from '@/lib/services/content';
import type { PostNode } from '@/lib/types';

export const revalidate = 60;

export const metadata = { title: 'Posts' };

export default async function PostsPage() {
  let posts: PostNode[] = [];

  try {
    posts = await getPosts();
  } catch {
    posts = [];
  }

  return (
    <section className="container">
      <div className="hero" style={{ paddingBottom: '1rem' }}>
        <h1>Posts</h1>
        <p>Example list view — extend `src/lib/services/content.ts` for your content model.</p>
      </div>
      {posts.length ? (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <p style={{ color: 'var(--muted)' }}>No posts yet. Run <code>docker compose up</code> to bootstrap WordPress.</p>
      )}
    </section>
  );
}
