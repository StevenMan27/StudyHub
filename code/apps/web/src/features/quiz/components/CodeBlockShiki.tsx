import { useEffect, useState } from 'react';
import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import { Check, Copy } from 'lucide-react';
import { useTheme } from '../../theme/ThemeProvider';

type HighlighterInstance = Awaited<ReturnType<typeof createHighlighterCore>>;

let highlighterPromise: Promise<HighlighterInstance> | null = null;

function getHighlighter(): Promise<HighlighterInstance> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [
        import('@shikijs/themes/github-light'),
        import('@shikijs/themes/github-dark-dimmed'),
      ],
      langs: [
        import('@shikijs/langs/c'),
        import('@shikijs/langs/python'),
        import('@shikijs/langs/java'),
        import('@shikijs/langs/sql'),
        import('@shikijs/langs/bash'),
        import('@shikijs/langs/json'),
      ],
      engine: createJavaScriptRegexEngine(),
    });
  }
  return highlighterPromise;
}

function normalizeLang(lang: string): string {
  const lower = lang.toLowerCase();
  if (lower === 'py') return 'python';
  if (lower === 'sh' || lower === 'shell') return 'bash';
  if (lower === 'plpgsql' || lower === 'postgresql') return 'sql';
  if (['c', 'python', 'java', 'sql', 'bash', 'json'].includes(lower)) return lower;
  return 'python';
}

export function CodeBlockShiki({
  code,
  language,
  filename,
  highlightErrorLine,
  highlightBlankLine,
  showCopy = true,
}: {
  code: string;
  language: string;
  filename?: string;
  highlightErrorLine?: number;
  highlightBlankLine?: number;
  showCopy?: boolean;
}) {
  const { theme } = useTheme();
  const [html, setHtml] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const lang = normalizeLang(language);
    getHighlighter()
      .then((hl) => {
        if (!active) return;
        const rendered = hl.codeToHtml(code, {
          lang,
          theme: theme.shikiTheme,
          transformers: [
            {
              line(node, line) {
                if (highlightErrorLine === line) {
                  this.addClassToHast(node, 'is-error-line');
                }
                if (highlightBlankLine === line) {
                  this.addClassToHast(node, 'is-blank-line');
                }
              },
            },
          ],
        });
        setHtml(rendered);
      })
      .catch(() => {
        if (active) setHtml('');
      });
    return () => {
      active = false;
    };
  }, [code, language, theme.shikiTheme, highlightErrorLine, highlightBlankLine]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => {
      // ignore clipboard errors
    });
  };

  return (
    <div className="shiki-code-wrapper" style={{ background: theme.mode === 'dark' ? '#22272e' : '#ffffff' }}>
      <div
        className="flex items-center justify-between gap-2 border-b px-4 py-2 text-xs"
        style={{
          borderColor: 'var(--border-divider)',
          background: theme.mode === 'dark' ? '#1c2128' : '#f8fafc',
          color: 'var(--text-secondary)',
        }}
      >
        <span className="font-mono font-semibold">
          {filename || language.toUpperCase()}
        </span>
        {showCopy && (
          <button
            type="button"
            onClick={handleCopy}
            className="btn-press inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-semibold"
            style={{
              borderColor: 'var(--border-card)',
              background: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        )}
      </div>

      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto px-4 py-3 font-mono text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
          <code>
            {code.split('\n').map((line, i) => (
              <span
                key={i}
                className={`line ${highlightErrorLine === i + 1 ? 'is-error-line' : ''} ${highlightBlankLine === i + 1 ? 'is-blank-line' : ''}`}
              >
                {line || ' '}
              </span>
            ))}
          </code>
        </pre>
      )}
    </div>
  );
}
