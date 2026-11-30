export default function ArtworkImage({ artwork, className = '', style }) {
  if (!artwork) {
    return null;
  }

  if (artwork.url) {
    return (
      <img
        src={artwork.url}
        alt={artwork.title}
        className={className}
        style={style}
        loading="lazy"
      />
    );
  }

  const [darkTone, midTone, lightTone] = artwork.palette || ['#262320', '#a98761', '#efeae0'];

  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      style={style}
      role="img"
      aria-label={artwork.title}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="400" fill={lightTone} />
      <rect x="44" y="48" width="312" height="190" fill={darkTone} />
      <circle cx="200" cy="260" r="78" fill={midTone} />
    </svg>
  );
}
