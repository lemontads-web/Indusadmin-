// Spam trap: a field people never see or reach (hidden, out of tab order,
// hidden from screen readers) that form-filling bots tend to fill in.
// isBot(form) is true when it has a value; the form then pretends to
// succeed and sends nothing.
import { HONEYPOT_NAME } from './spamTrap';

export default function Honeypot() {
  return (
    <span aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </span>
  );
}
