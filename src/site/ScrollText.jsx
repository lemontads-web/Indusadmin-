import splitWords from './splitWords';

const word = (text, n, key) => <span key={key} style={{ '--w': n }}>{text}</span>;

// A paragraph whose words brighten in order as the visitor scrolls past it
// (.il-scrolltext in site.css). Fully lit where the browser can't do that.
export default function ScrollText({ children }) {
  const { words, count } = splitWords(children, word);
  return <p className="il-scrolltext" style={{ '--n': count }}>{words}</p>;
}
