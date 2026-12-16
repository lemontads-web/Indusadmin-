import Glow from './Glow';

// Header of every inner page: a black panel with a glowing heater, a big title
// whose last words are lit in flame, and a step cut into its bottom edge so the
// page below slots into it.
//   heat   the part of `title` to light up (must appear in `title`)
//   art    a baked photo: "grid", "coil", "sleeves" or "loops" ("loops-steel" = cold)
//   photo  or a catalogue photo: { src, category }
//   edge   colour of the panel below, when it isn't the page's Paper
export default function PageHeader({ eyebrow, title, heat, lead, art = 'grid', photo, edge, children }) {
  const at = heat ? title.indexOf(heat) : -1;
  const file = `/images/home/${art.includes('-') ? art : `${art}-hot`}`;
  return (
    <header className="il-phead il-dark" style={edge ? { '--edge': edge } : undefined}>
      {photo
        ? <Glow key={photo.src} src={photo.src} category={photo.category} hot priority className="il-phead-photo" />
        : (
          <img
            className="il-phead-art"
            src={`${file}-1500.webp`}
            srcSet={`${file}-900.webp 900w, ${file}-1500.webp 1500w`}
            sizes="(max-width: 767px) 130vw, 66vw"
            alt=""
            width="1500"
            height="844"
          />
        )}
      <span className="il-draft" aria-hidden="true" />
      <div className="il-phead-text">
        {eyebrow && <p className="il-label">{`[ ${eyebrow} ]`}</p>}
        <h1 className="il-title">
          {at < 0 ? title : <>{title.slice(0, at)}<span className="il-flame">{heat}</span>{title.slice(at + heat.length)}</>}
        </h1>
        {lead && <p className="il-lead">{lead}</p>}
        {children}
      </div>
    </header>
  );
}
