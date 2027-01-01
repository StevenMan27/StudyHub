import katex from 'katex';
import 'katex/dist/katex.min.css';

export function MathBlock({ tex }: { tex: string }) {
  let rendered = '';
  try {
    rendered = katex.renderToString(tex, {
      displayMode: true,
      throwOnError: false,
      strict: false,
    });
  } catch {
    rendered = '';
  }

  return (
    <div
      className="ltr-isolate overflow-x-auto rounded-xl border px-4 py-3"
      style={{
        background: 'var(--bg-subtle)',
        borderColor: 'var(--border-divider)',
        color: 'var(--text-primary)',
      }}
    >
      {rendered ? (
        <div dangerouslySetInnerHTML={{ __html: rendered }} />
      ) : (
        <code className="text-sm">{tex}</code>
      )}
    </div>
  );
}
