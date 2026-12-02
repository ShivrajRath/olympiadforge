import { useEffect } from 'react';
import { site } from '../config/site';

export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} — K–12 Mathematics Olympiad Practice`;
  }, [title]);
}
