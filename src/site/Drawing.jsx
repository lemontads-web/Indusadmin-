import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { VStack } from '@astryxdesign/core/Layout';

// "Made to your drawing": a real heater on blueprint paper with numbered
// callouts (1-4) for the four things a buyer specifies. The numbers match
// the list beside it. Drawn in the photo's own 1400 x 933 coordinates.

const BRASS = 'var(--ih-brass)';
const line = { stroke: BRASS, strokeWidth: 3, fill: 'none' };
const thin = { stroke: BRASS, strokeWidth: 2, fill: 'none', strokeDasharray: '10 8' };

const Marker = ({ x, y, n }) => (
  <g>
    <circle cx={x} cy={y} r="38" fill={BRASS} />
    <text x={x} y={y + 15} textAnchor="middle" fontSize="44" fontWeight="700" fill="#fff" fontFamily="inherit">{n}</text>
  </g>
);

export default function Drawing() {
  return (
    <AspectRatio ratio={1400 / 933}>
      <VStack className="ih-blueprint relative w-full h-full">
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
          <path d="M520 870 H1000 M520 845 V895 M1000 845 V895" style={line} />
          <path d="M540 870 l24 -12 v24 z M980 870 l-24 -12 v24 z" fill={BRASS} />
          <Marker x={760} y={870} n={1} />
          {/* 1: height, dimension line on the right */}
          <path d="M1090 285 V810 M1065 285 H1115 M1065 810 H1115" style={line} />
          <path d="M1000 285 H1065 M1000 810 H1065" style={thin} />
          {/* 2: sheath, leader to the tube */}
          <path d="M905 470 L1210 400" style={line} />
          <circle cx="905" cy="470" r="9" fill={BRASS} />
          <Marker x={1250} y={392} n={2} />
          {/* 3: rating, leader to the heated loop */}
          <path d="M640 690 L300 760" style={line} />
          <circle cx="640" cy="690" r="9" fill={BRASS} />
          <Marker x={262} y={768} n={3} />
          {/* 4: terminals */}
          <path d="M392 150 L240 90 M345 205 L240 90" style={line} />
          <circle cx="392" cy="150" r="9" fill={BRASS} />
          <circle cx="345" cy="205" r="9" fill={BRASS} />
          <Marker x={205} y={78} n={4} />
        </svg>
      </VStack>
    </AspectRatio>
  );
}
