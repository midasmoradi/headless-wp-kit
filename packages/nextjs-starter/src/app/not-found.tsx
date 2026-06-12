import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container article">
      <h1>404</h1>
      <p>Page not found.</p>
      <p><Link href="/" style={{ color: 'var(--accent)' }}>Back to starter</Link></p>
    </section>
  );
}
