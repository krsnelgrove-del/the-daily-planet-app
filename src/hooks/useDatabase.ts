'use client';
import { useState, useCallback } from 'react';

export type PostLocation = {
  lat: number;
  lon: number;
  precision: 'country';
};

export type Post = {
  _id: string;
  id: string;
  title: string;
  meta_description: string;
  content: string;
  url: string;
  published_at: string; // ISO string, use new Date(post.published_at) to format
  fetched_at: string;
  datatype: string;
  language: string;
  country: string[];
  category: string[];
  keyword: string[];
  creator: string[];
  duplicate: boolean;
  media: { image_url: string | null; video_url: string | null };
  source: { name: string; url: string; icon_url: string; priority: number };
  location: PostLocation | null; // added by the API route; null if the country is unknown
};

/**
 * getPostsByCountry(code: string) - Fetches all posts from mongodb, filtered by country
 *
 * if string of "ALL" is passed into the code param, all posts will be fetched
 * @param code - The target country filter.
 * @returns successfully fetched posts are stored into useDatabase().posts
 */
export function useDatabase() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPostsByCountry = useCallback(async (code?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/countries/${encodeURIComponent(code ?? "ALL")}/posts`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);

      setPosts(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { posts, loading, error, getPostsByCountry };
}