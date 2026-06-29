import { Card } from '../components/Card';
import { attrsToId, type Attrs, type Card as CardModel } from '../lib/set';
import { useApp } from '../state/AppContext';
import './HowToPlay.css';

const mk = (attrs: Attrs): CardModel => ({ id: attrsToId(attrs), attrs });

// Valid: number all-different, color all-different, shape & shading the same.
const VALID: CardModel[] = [mk([0, 0, 0, 0]), mk([1, 1, 0, 0]), mk([2, 2, 0, 0])];
// Invalid: two greens, one red — color is "two the same", which is never allowed.
const INVALID: CardModel[] = [mk([0, 0, 0, 0]), mk([1, 1, 0, 0]), mk([2, 1, 0, 0])];

export function HowToPlay({ onBack }: { onBack: () => void }) {
  const { settings } = useApp();
  const cb = settings.colorblind;

  return (
    <div className="howto">
      <header className="howto-head">
        <button className="btn btn-ghost" onClick={onBack}>‹ Menu</button>
        <h1>How to play</h1>
        <span style={{ width: 64 }} />
      </header>

      <section className="howto-body">
        <p>
          A <strong>SET</strong> is 3 cards where each of the four features —
          <em> number, color, shape,</em> and <em>shading</em> — is either
          <strong> all the same</strong> or <strong>all different</strong> across the three cards.
          Never two-the-same-and-one-different.
        </p>

        <div className="howto-example good">
          <div className="ex-head">
            <span className="ex-badge ok">✓ Valid set</span>
            <span className="ex-note">Numbers all different · colors all different · shape &amp; shading all same</span>
          </div>
          <div className="ex-cards">
            {VALID.map((c) => (
              <Card key={c.id} card={c} colorblind={cb} disabled />
            ))}
          </div>
        </div>

        <div className="howto-example bad">
          <div className="ex-head">
            <span className="ex-badge no">✗ Not a set</span>
            <span className="ex-note">Color is two green + one red — that breaks the rule</span>
          </div>
          <div className="ex-cards">
            {INVALID.map((c, i) => (
              <Card key={c.id} card={c} colorblind={cb} state={i === 2 ? 'wrong' : 'idle'} disabled />
            ))}
          </div>
        </div>

        <h2>The features</h2>
        <ul className="howto-list">
          <li><strong>Number</strong> — 1, 2 or 3 symbols</li>
          <li><strong>Color</strong> — red, green or purple</li>
          <li><strong>Shape</strong> — oval, diamond or squiggle</li>
          <li><strong>Shading</strong> — solid, striped or open</li>
        </ul>

        <h2>Modes</h2>
        <ul className="howto-list">
          <li><strong>Daily</strong> — find 6 sets on one fixed board as fast as you can. Everyone gets the same puzzle; build a streak.</li>
          <li><strong>Classic</strong> — relaxed play through the whole deck.</li>
          <li><strong>Blitz</strong> — score as many sets as possible in 60 seconds.</li>
          <li><strong>Survival</strong> — 3 lives; a wrong set costs one.</li>
          <li><strong>2-Player Duel</strong> — buzz in (A / L) then claim a set before your opponent.</li>
        </ul>

        <p className="howto-tip">
          Tip: turn on <strong>colorblind mode</strong> in Settings for a high-contrast palette and a
          per-color letter.
        </p>
      </section>
    </div>
  );
}
