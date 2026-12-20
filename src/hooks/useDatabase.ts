// hooks/useDatabase.ts
'use client';
import { useState } from 'react';

export function useDatabase() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const getPostsByCountry = async (code: string): Promise<void> => {
    setLoading(true);
    try {
      const res = await fetch(`/api/countries/${code}/posts`);
      const data = await res.json();
      setPosts(data);
    }
    catch (error) {
        console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return { posts, loading, getPostsByCountry };
}
