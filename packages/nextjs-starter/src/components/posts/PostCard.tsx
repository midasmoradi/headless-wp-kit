import Link from 'next/link';
import type { PostNode } from '@/lib/types';

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

export function PostCard({ post }: { post: PostNode }) {
  return (
    <article className="post-card">
      <Link href={`/posts/${post.slug}`}>
        <div className="post-card__body">
          <p className="post-card__meta">{new Date(post.date).toLocaleDateString()}</p>
          <h2>{post.title}</h2>
          <p>{stripHtml(post.excerpt)}</p>
        </div>
      </Link>
    </article>
  );
}
