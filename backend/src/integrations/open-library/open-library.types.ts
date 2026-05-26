export interface OlSearchDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  isbn?: string[];
  subject?: string[];
  number_of_pages_median?: number;
}

export interface OlSearchResponse {
  numFound: number;
  start: number;
  docs: OlSearchDoc[];
}

export interface OlAuthorRef {
  author?: { key?: string };
}

export interface OlWorkResponse {
  title?: string;
  description?: string | { type?: string; value?: string };
  covers?: number[];
  authors?: OlAuthorRef[];
  subjects?: string[];
  first_publish_date?: string;
  created?: { value?: string };
}

export interface OlAuthorResponse {
  name?: string;
}
