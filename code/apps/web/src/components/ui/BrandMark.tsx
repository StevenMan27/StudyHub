/**
 * Minimal typographic SH (StudyHub) logo mark that adapts cleanly to all 24 themes
 * while maintaining crisp readability and contrast.
 */
export function BrandMark({
  size = 40,
  rounded = 'rounded-[12px]',
}: {
  size?: number;
  rounded?: string;
}) {
  const fontSize = Math.round(size * 0.42);

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border font-extrabold tracking-tight select-none ${rounded}`}
      style={{
        width: size,
        height: size,
        fontSize,
        lineHeight: 1,
        fontFamily: 'var(--font-display)',
        background: 'var(--accent-soft-bg)',
        color: 'var(--accent-soft-fg)',
        borderColor: 'color-mix(in srgb, var(--accent) 36%, var(--glass-specular))',
        boxShadow: 'inset 0 1px 0 var(--glass-specular)',
      }}
    >
      SH
    </span>
  );
}
