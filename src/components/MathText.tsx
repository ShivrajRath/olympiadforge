import { useMemo } from 'react';
import katex from 'katex';
import { splitMath } from '../lib/latexSegments';
import { cn } from '../lib/format';

interface MathTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'div' | 'p';
}

/**
 * Renders mixed prose and LaTeX. KaTeX CSS and fonts are bundled locally by
 * Vite, so equations render identically offline and under a Pages subpath.
 */
export function MathText({ text, className, as = 'span' }: MathTextProps) {
  const content = useMemo(() => {
    const segments = splitMath(text);
    return segments.map((segment, index) => {
      if (segment.type === 'text') {
        return (
          <span key={index} className="whitespace-pre-line">
            {segment.value}
          </span>
        );
      }
      let html = '';
      try {
        html = katex.renderToString(segment.value, {
          displayMode: segment.type === 'display',
          throwOnError: false,
          strict: false,
          trust: false,
          output: 'html',
        });
      } catch {
        html = '';
      }
      if (!html) {
        return <span key={index}>{segment.value}</span>;
      }
      return (
        <span
          key={index}
          className={
            segment.type === 'display'
              ? 'my-3 block overflow-x-auto py-1 text-center'
              : 'inline'
          }
          // KaTeX returns sanitized HTML built from our own static content.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    });
  }, [text]);

  const Tag = as;
  return <Tag className={cn(className)}>{content}</Tag>;
}

export function MathInline({ text, className }: { text: string; className?: string }) {
  return <MathText text={text} className={className} />;
}
