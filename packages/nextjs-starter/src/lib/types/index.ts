export interface HeadlessPostFields {
  subtitle?: string | null;
  readingTime?: number | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImage?: string | null;
}

export interface HeadlessPageFields {
  heroTitle?: string | null;
  heroSubtitle?: string | null;
}

export interface MediaItem {
  sourceUrl: string;
  altText?: string | null;
  mediaDetails?: {
    width?: number | null;
    height?: number | null;
  } | null;
}

export interface PostNode {
  id: string;
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  content?: string;
  canonicalUrl?: string | null;
  headlessFields?: HeadlessPostFields | null;
  featuredImage?: { node: MediaItem } | null;
  author?: { node: { name: string; slug: string } } | null;
  categories?: { nodes: Array<{ name: string; slug: string }> } | null;
}

export interface PageNode {
  id: string;
  title: string;
  slug: string;
  content: string;
  headlessFields?: HeadlessPageFields | null;
  featuredImage?: { node: MediaItem } | null;
}

export interface AuthorNode {
  name: string;
  slug: string;
  description?: string | null;
  posts: PostNode[];
}

export interface CategoryNode {
  name: string;
  slug: string;
  description?: string | null;
  posts: PostNode[];
}

export interface GraphQLHealth {
  ok: boolean;
  message: string;
}
