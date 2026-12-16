import { Children, cloneElement, isValidElement } from 'react';

// Wraps every word of `children` in a span numbered with --w, keeping the real
// spaces between them, so the text still reads, copies and wraps as normal.
// `wrap(word, index, key)` returns the element for one word.
export default function splitWords(children, wrap) {
  let n = 0;
  const walk = (nodes) => Children.map(nodes, (node) => {
    if (typeof node === 'string' || typeof node === 'number') {
      return String(node).split(/(\s+)/).map((part, i) => (part.trim() ? wrap(part, n++, i) : part || null));
    }
    if (isValidElement(node) && !node.props['data-whole'] && node.props.children != null) {
      return cloneElement(node, undefined, walk(node.props.children));
    }
    return node;
  });
  return { words: walk(children), count: n };
}
