const FILES = import.meta.glob('../assets/icons/*.svg', { eager: true, query: '?url', import: 'default' });

/** Files are exported from Figma. Used as a mask, so an icon takes the colour of the text around it. */
export default function Icon({ name, className = 'size-5' }) {
  return (
    <span
      aria-hidden="true" style={{ maskImage: `url("${FILES[`../assets/icons/${name}.svg`]}")` }}
      className={`inline-block shrink-0 bg-current mask-contain mask-center mask-no-repeat forced-color-adjust-none ${className}`}
    />
  );
}
