import { useState, useEffect } from 'react';
import type { ExternalBlob } from '../backend';

interface UseExternalBlobObjectUrlResult {
  objectUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

export function useExternalBlobObjectUrl(blob: ExternalBlob | null | undefined): UseExternalBlobObjectUrlResult {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    let url: string | null = null;

    const loadBlob = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const bytes = await blob.getBytes();
        if (!isMounted) return;

        const blobObj = new Blob([bytes], { type: 'image/jpeg' });
        url = URL.createObjectURL(blobObj);
        setObjectUrl(url);
      } catch (err: any) {
        if (!isMounted) return;
        console.error('Failed to load blob:', err);
        setError(err.message || 'Failed to load document');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadBlob();

    return () => {
      isMounted = false;
      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [blob]);

  return { objectUrl, isLoading, error };
}
