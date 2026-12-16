import Reveal from './Reveal';
import Title from './Title';

// Header of every inner page: a big title beside a real product photo, closed
// by a blue line that steps down at 45 degrees.
//   accent  the part of `title` set in blue (must appear in `title`)
//   art     a large site photo: "serpentine", "mica-bands", "loops" or "stamped"
//   photo   or the address of a catalogue photo
export default function PageHeader({ eyebrow, title, accent, lead, art = 'serpentine', photo, children }) {
  const at = accent ? title.indexOf(accent) : -1;
  return (
    <header className="il-phead">
      {photo
        ? <img key={photo} className="il-phead-art" src={photo} alt="" width="898" height="500" fetchPriority="high" />
        : (
          <img
            className="il-phead-art"
            src={`/images/home/${art}-1300.webp`}
            srcSet={`/images/home/${art}-700.webp 700w, /images/home/${art}-1300.webp 1300w`}
            sizes="(max-width: 767px) 90vw, 44vw"
            alt=""
            width="1300"
            height="860"
          />
        )}
      <div className="il-phead-text">
        {eyebrow && <p className="il-eyebrow">{eyebrow}</p>}
        {/* key: a new title (another product family) plays again */}
        <Title key={title} as="h1" className="il-title">
          {at < 0 ? title : <>{title.slice(0, at)}<span className="il-blue-text">{accent}</span>{title.slice(at + accent.length)}</>}
        </Title>
        {lead && <Reveal key={lead} as="p" index={4} className="il-lead">{lead}</Reveal>}
        {children}
      </div>
    </header>
  );
}
