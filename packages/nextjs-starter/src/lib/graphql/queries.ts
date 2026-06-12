export const HEALTH_CHECK = `
  query HealthCheck {
    generalSettings {
      title
      description
    }
  }
`;

const POST_CARD_FIELDS = `
  id
  title
  slug
  date
  excerpt
  featuredImage {
    node {
      sourceUrl
      altText
    }
  }
  headlessFields {
    subtitle
    readingTime
  }
`;

export const GET_POSTS = `
  query GetPosts($first: Int = 12) {
    posts(first: $first, where: { status: PUBLISH }) {
      nodes {
        ${POST_CARD_FIELDS}
      }
    }
  }
`;

export const GET_POST_BY_SLUG = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      id
      title
      slug
      date
      excerpt
      content
      canonicalUrl
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      headlessFields {
        subtitle
        readingTime
        seoTitle
        seoDescription
        ogImage
      }
      author {
        node {
          name
          slug
        }
      }
      categories {
        nodes {
          name
          slug
        }
      }
    }
  }
`;

export const GET_POST_SLUGS = `
  query GetPostSlugs {
    posts(first: 100, where: { status: PUBLISH }) {
      nodes { slug }
    }
  }
`;

export const GET_PAGE_BY_SLUG = `
  query GetPageBySlug($slug: ID!) {
    page(id: $slug, idType: URI) {
      id
      title
      slug
      content
      headlessFields {
        heroTitle
        heroSubtitle
      }
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
    }
  }
`;

export const GET_AUTHOR_BY_SLUG = `
  query GetAuthorBySlug($slug: ID!) {
    user(id: $slug, idType: SLUG) {
      name
      slug
      description
      posts(first: 24, where: { status: PUBLISH }) {
        nodes {
          ${POST_CARD_FIELDS}
        }
      }
    }
  }
`;

export const GET_AUTHOR_SLUGS = `
  query GetAuthorSlugs {
    users(first: 50) {
      nodes { slug }
    }
  }
`;

export const GET_CATEGORY_BY_SLUG = `
  query GetCategoryBySlug($slug: ID!) {
    category(id: $slug, idType: SLUG) {
      name
      slug
      description
      posts(first: 24, where: { status: PUBLISH }) {
        nodes {
          ${POST_CARD_FIELDS}
        }
      }
    }
  }
`;

export const GET_CATEGORY_SLUGS = `
  query GetCategorySlugs {
    categories(first: 50) {
      nodes { slug }
    }
  }
`;

export const SEARCH_POSTS = `
  query SearchPosts($search: String!, $first: Int = 20) {
    posts(first: $first, where: { search: $search, status: PUBLISH }) {
      nodes {
        ${POST_CARD_FIELDS}
      }
    }
  }
`;

export const GET_PAGE_SLUGS = `
  query GetPageSlugs {
    pages(first: 50, where: { status: PUBLISH }) {
      nodes { slug }
    }
  }
`;
