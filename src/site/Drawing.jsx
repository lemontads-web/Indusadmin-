import { useRef } from 'react';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { VStack } from '@astryxdesign/core/Layout';
import useInView from './useInView';

// "Made to your drawing": a real heater on blueprint paper with numbered
// callouts (1-4) for the four things a buyer specifies (drawingCallouts.js).
// Drawn in the photo's own 1400 x 933 coordinates. When it scrolls into view
// the part fades in, the brass lines draw themselves in order and the
// markers pop in 1 to 4 (all instant under reduced motion; see site.css).
const BRASS = 'var(--ih-brass)';
const line = { stroke: BRASS, strokeWidth: 3, fill: 'none' };
const thin = { stroke: BRASS, strokeWidth: 2, fill: 'none', strokeDasharray: '10 8' };

// A stroke that draws itself; `i` is its turn in the sequence.
const Line = ({ d, i }) => <path d={d} style={{ ...line, '--i': i }} className="ih-line" pathLength="1" />;
const Dot = ({ x, y, i }) => <circle cx={x} cy={y} r="9" fill={BRASS} className="ih-fade" style={{ '--i': i }} />;

const Marker = ({ x, y, n }) => (
  <g className="ih-marker" style={{ '--i': n - 1 }}>
    <circle cx={x} cy={y} r="38" fill={BRASS} />
    <text x={x} y={y + 15} textAnchor="middle" fontSize="44" fontWeight="700" fill="#0B0D10" fontFamily="inherit">{n}</text>
  </g>
);

export default function Drawing() {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.35 });
  return (
    <AspectRatio ratio={1400 / 933}>
      <VStack ref={ref} className={`ih-blueprint ih-draw relative w-full h-full${inView ? ' is-in' : ''}`}>
        <img
          src="/images/originals/17.jpg"
          alt="U-shaped tubular heater with two threaded terminals, marked up like a technical drawing"
          width="1400"
          height="933"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-contain"
        />
        <svg viewBox="0 0 1400 933" className="absolute inset-0 w-full h-full" aria-hidden="true">
          {/* 1: overall length, dimension line under the part */}
          <Line d="M520 870 H1000" i={0} />
          <Line d="M520 845 V895 M1000 845 V895" i={0} />
          <path d="M540 870 l24 -12 v24 z M980 870 l-24 -12 v24 z" fill={BRASS} className="ih-fade" style={{ '--i': 0 }} />
          {/* 1: height, dimension line on the right */}
          <Line d="M1090 285 V810" i={0.5} />
          <Line d="M1065 285 H1115 M1065 810 H1115" i={0.5} />
          <path d="M1000 285 H1065 M1000 810 H1065" style={{ ...thin, '--i': 0.5 }} className="ih-fade" />
          <Marker x={760} y={870} n={1} />
          {/* 2: sheath, leader to the tube */}
          <Line d="M905 470 L1210 400" i={1} />
          <Dot x={905} y={470} i={1} />
          <Marker x={1250} y={392} n={2} />
          {/* 3: rating, leader to the heated loop */}
          <Line d="M640 690 L300 760" i={2} />
          <Dot x={640} y={690} i={2} />
          <Marker x={262} y={768} n={3} />
          {/* 4: terminals */}
          <Line d="M392 150 L240 90" i={3} />
          <Line d="M345 205 L240 90" i={3} />
          <Dot x={392} y={150} i={3} />
          <Dot x={345} y={205} i={3} />
          <Marker x={205} y={78} n={4} />
        </svg>
      </VStack>
    </AspectRatio>
  );
}
