// hooks/useDatabase.ts
'use client';
import { useState, useCallback } from 'react';

export type Post = {
  _id: string;
  title: string;
  description: string;
  url: string;
  imageUrl: string;
  countries: string[];
};

export function useDatabase() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPostsByCountry = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/countries/${encodeURIComponent(code)}/posts`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
      setPosts(data);

    } catch (err) {
      console.error(err);
      
      setError(err instanceof Error ? err.message : 'Unknown error');
    //   setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { posts, loading, error, getPostsByCountry };
}