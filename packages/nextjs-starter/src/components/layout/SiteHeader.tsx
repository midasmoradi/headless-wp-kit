import Link from 'next/link';
import { SearchForm } from '@/components/search/SearchForm';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { starterConfig } from '../../../starter.config';

export function SiteHeader() {
  return (
    <header className="shell-header">
      <div className="container shell-header__inner">
        <Link href="/" className="brand">
          Headless<em>WP</em> Kit
        </Link>
        <nav className="nav">
          <Link href="/posts">Posts</Link>
          <Link href="/search">Search</Link>
          <a href={starterConfig.links.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
      <div className="container shell-header__search">
        <SearchForm />
      </div>
    </header>
  );
}
