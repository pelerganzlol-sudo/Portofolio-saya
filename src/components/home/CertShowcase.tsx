import { useState } from 'react';
import { S } from '../../data/site';
import { CertCard } from '../Cards';

/** Single 16:9 certificate showcase with selectable thumbnail list. */
export function CertShowcase() {
  const [active, setActive] = useState(0);
  const list = S.featuredCerts;
  const c = list[active] ?? list[0];
  if (!c) return null;
  return (
    <div className="cs">
      <div className="cs-stage">
        <CertCard key={c.id} c={c} i={S.certs.findIndex((x) => x.id === c.id)} extraClass="in" />
      </div>
      <div className="cs-list">
        {list.map((x, i) => (
          <button type="button" key={x.id} aria-pressed={i === active} onClick={() => setActive(i)}>
            <img src={x.img} alt="" loading="lazy" width={1600} height={900} />
            <span>{x.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
