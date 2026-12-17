import Title from './Title';

// Home headline: four short lines, the two promises in blue
export default function HeroTitle() {
  return (
    <Title as="h1" className="il-h1 il-hero-title">
      <span>Engineered </span>
      <span>to <span className="il-blue-text">heat</span> </span>
      <span>Built to </span>
      <span className="il-blue-text">perform</span>
    </Title>
  );
}
