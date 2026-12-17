import { useRef } from 'react';
import useInView from './useInView';

// Rising line over the company's milestones: when it scrolls into view the line
// draws itself from left to right and each year lights up as the line reaches
// it (.il-graph in site.css). It pictures the story, not sales figures, so it
// has no scale. The milestones themselves are the list below it.
// x and y are percent of the graph; x matches the four columns of that list.
const POINTS = [[12.5, 78], [37.5, 62], [62.5, 45], [87.5, 26]];
const LINE = `M0 85 C5 83 8 81 12.5 78 S29 67 37.5 62 S54 51 62.5 45 S79 31 87.5 26 S96 20 100 18`;

export default function MilestoneGraph({ labels }) {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.4 });
  return (
    <div ref={ref} className={`il-graph${inView ? ' is-in' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="il-graph-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#136FA8" stopOpacity="0.2" />
            <stop offset="1" stopColor="#136FA8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="il-graph-draw">
          <path d={`${LINE} V100 H0 Z`} fill="url(#il-graph-fill)" />
          <path d={LINE} fill="none" stroke="#136FA8" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      {POINTS.map(([x, y], i) => (
        <span key={labels[i]} className="il-graph-point" style={{ left: `${x}%`, top: `${y}%`, '--i': i }}>
          <b>{labels[i]}</b>
        </span>
      ))}
    </div>
  );
}
