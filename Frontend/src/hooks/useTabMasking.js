import { useEffect, useRef } from 'react';

export const useTabMasking = () => {
  const originalTitle = useRef(document.title);
  const originalFavicon = useRef(null);

  useEffect(() => {
    // Store original favicon
    const link = document.querySelector("link[rel~='icon']");
    if (link) {
      originalFavicon.current = link.href;
    }

    const handleVisibilityChange = () => {
      const link = document.querySelector("link[rel~='icon']") || document.createElement('link');
      link.rel = 'icon';
      
      if (document.visibilityState === 'hidden') {
        document.title = 'Daily Weather';
        link.href = '/weather-favicon.svg';
        document.head.appendChild(link);
      } else {
        document.title = originalTitle.current;
        if (originalFavicon.current) {
          link.href = originalFavicon.current;
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);
};
