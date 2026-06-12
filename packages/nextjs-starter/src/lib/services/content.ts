import { fetchGraphQL } from '@/lib/graphql/client';
import {
  GET_AUTHOR_BY_SLUG,
  GET_AUTHOR_SLUGS,
  GET_CATEGORY_BY_SLUG,
  GET_CATEGORY_SLUGS,
  GET_PAGE_BY_SLUG,
  GET_PAGE_SLUGS,
  GET_POST_BY_SLUG,
  GET_POST_SLUGS,
  GET_POSTS,
  HEALTH_CHECK,
  SEARCH_POSTS,
} from '@/lib/graphql/queries';
import type { AuthorNode, CategoryNode, GraphQLHealth, PageNode, PostNode } from '@/lib/types';

export async function checkGraphQLHealth(): Promise<GraphQLHealth> {
  try {
    const data = await fetchGraphQL<{ generalSettings: { title: string } }>(HEALTH_CHECK);
    return { ok: true, message: data.generalSettings.title };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'GraphQL unavailable',
    };
  }
}

export async function getPosts(first = 12): Promise<PostNode[]> {
  const data = await fetchGraphQL<{ posts: { nodes: PostNode[] } }>(GET_POSTS, { first });
  return data.posts?.nodes ?? [];
}

export async function getPostBySlug(slug: string): Promise<PostNode | null> {
  const data = await fetchGraphQL<{ post: PostNode | null }>(GET_POST_BY_SLUG, { slug });
  return data.post ?? null;
}

export async function getPostSlugs(): Promise<string[]> {
  const data = await fetchGraphQL<{ posts: { nodes: Array<{ slug: string }> } }>(GET_POST_SLUGS);
  return data.posts?.nodes.map((n) => n.slug) ?? [];
}

export async function getPageBySlug(slug: string): Promise<PageNode | null> {
  const data = await fetchGraphQL<{ page: PageNode | null }>(GET_PAGE_BY_SLUG, { slug });
  return data.page ?? null;
}

export async function getPageSlugs(): Promise<string[]> {
  const data = await fetchGraphQL<{ pages: { nodes: Array<{ slug: string }> } }>(GET_PAGE_SLUGS);
  return data.pages?.nodes.map((n) => n.slug) ?? [];
}

export async function getAuthorBySlug(slug: string): Promise<AuthorNode | null> {
  const data = await fetchGraphQL<{ user: { name: string; slug: string; description?: string; posts: { nodes: PostNode[] } } | null }>(
    GET_AUTHOR_BY_SLUG,
    { slug },
  );
  if (!data.user) return null;
  return { ...data.user, posts: data.user.posts?.nodes ?? [] };
}

export async function getAuthorSlugs(): Promise<string[]> {
  const data = await fetchGraphQL<{ users: { nodes: Array<{ slug: string }> } }>(GET_AUTHOR_SLUGS);
  return data.users?.nodes.map((n) => n.slug).filter(Boolean) ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<CategoryNode | null> {
  const data = await fetchGraphQL<{
    category: { name: string; slug: string; description?: string; posts: { nodes: PostNode[] } } | null;
  }>(GET_CATEGORY_BY_SLUG, { slug });
  if (!data.category) return null;
  return { ...data.category, posts: data.category.posts?.nodes ?? [] };
}

export async function getCategorySlugs(): Promise<string[]> {
  const data = await fetchGraphQL<{ categories: { nodes: Array<{ slug: string }> } }>(GET_CATEGORY_SLUGS);
  return data.categories?.nodes.map((n) => n.slug) ?? [];
}

export async function searchPosts(query: string, first = 20): Promise<PostNode[]> {
  const data = await fetchGraphQL<{ posts: { nodes: PostNode[] } }>(SEARCH_POSTS, { search: query, first });
  return data.posts?.nodes ?? [];
}
