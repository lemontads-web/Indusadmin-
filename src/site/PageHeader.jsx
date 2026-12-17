import Reveal from './Reveal';
import Title from './Title';

// Header of every inner page: a thin title with a blue line on its left.
//   eyebrow  small label over the title
//   accent   the part of `title` set in blue (must appear in `title`)
//   art      a large site photo on the right: "serpentine", "mica-bands", "loops" or "stamped"
//   photo    or the address of a catalogue photo
//   aside    or something to use there instead of a photo, such as a search box
export default function PageHeader({ eyebrow, title, accent, lead, art, photo, aside, children }) {
  const at = accent ? title.indexOf(accent) : -1;
  return (
    <header className={`il-phead${art || photo ? '' : ' is-plain'}`}>
      <div className="il-phead-text">
        {eyebrow && <p className="il-label">{eyebrow}</p>}
        {/* key: a new title (another product family) plays again */}
        <Title key={title} as="h1" className="il-title">
          {at < 0 ? title : <>{title.slice(0, at)}<span className="il-inline il-blue-text">{accent}</span>{title.slice(at + accent.length)}</>}
        </Title>
        {lead && <Reveal key={lead} as="p" index={4} className="il-lead">{lead}</Reveal>}
        {children}
      </div>
      {photo && <img key={photo} className="il-phead-art" src={photo} alt="" width="898" height="500" fetchPriority="high" />}
      {!photo && art && (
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
      {aside && <div className="il-phead-aside">{aside}</div>}
    </header>
  );
}
