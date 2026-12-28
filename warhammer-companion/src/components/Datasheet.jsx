import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ruleForKeyword } from '../data/rules.js';
import RuleSheet from './RuleSheet.jsx';
import { Card, Section } from './ui.jsx';

const show = (value) => String(value).replace(/^-(?=\d)/, '−');
const title = (keyword) => keyword.replace(/[A-Z][A-Z'’]+/g, (word) => word[0] + word.slice(1).toLowerCase());

function Numbers({ values, large }) {
  return (
    <dl className="mt-2 grid grid-cols-[repeat(6,minmax(max-content,1fr))] gap-x-2">
      {values.map(([label, value]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className={`font-semibold whitespace-nowrap tabular-nums ${large ? 'text-xl' : 'text-base'}`}>{show(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Keywords({ items, onRule }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4">
      {items.map((item) => {
        const rule = ruleForKeyword(item);
        return (
          <li key={item}>
            {rule ? (
              <button type="button" className="min-h-11 text-left text-accent" onClick={() => onRule(rule)}>{title(item)}</button>
            ) : (
              <span className="inline-flex min-h-11 items-center">{title(item)}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Weapons({ heading, weapons, skill, onRule }) {
  if (weapons.length === 0) return null;
  return (
    <Section title={heading}>
      <Card as="ul">
        {weapons.map((w, i) => (
          <li key={`${w.name}-${i}`} className="px-4 pt-4 pb-2">
            <h3>{w.name.replace(/ - /g, ' – ')}</h3>
            {w.usedBy && <p className="text-sm text-muted">{w.usedBy.join(', ')}</p>}
            <Numbers values={[['Range', w.range], ['A', w.A], [skill, w[skill]], ['S', w.S], ['AP', w.AP], ['D', w.D]]} />
            {w.keywords.length > 0 ? <Keywords items={w.keywords} onRule={onRule} /> : <div className="h-2" />}
          </li>
        ))}
      </Card>
    </Section>
  );
}

function UnitLinks({ title: heading, ids, faction, linkTo }) {
  const known = ids.filter((id) => faction.unitById[id]);
  if (known.length === 0) return null;
  return (
    <Section title={heading}>
      <Card as="ul" className="px-4 py-2 divide-y-0!">
        {known.map((id) => (
          <li key={id}>
            {linkTo ? (
              <Link to={linkTo(id)} className="flex min-h-11 items-center text-accent">{faction.unitById[id].name}</Link>
            ) : (
              <span className="flex min-h-11 items-center">{faction.unitById[id].name}</span>
            )}
          </li>
        ))}
      </Card>
    </Section>
  );
}

/** Everything on a unit's card, used in both the army builder and the reference. */
export default function Datasheet({ sheet, faction, linkTo }) {
  const [rule, setRule] = useState(null);
  const ledBy = faction.units.filter((u) => u.attachesTo.includes(sheet.id)).map((u) => u.id);
  const conditional = sheet.models.some((m) => m.invuln?.endsWith('*'));
  const unknown = JSON.stringify([sheet.models, sheet.ranged, sheet.melee, sheet.coreAbilities]).includes('?');

  return (
    <>
      <Section
        title="Stats"
        note={[
          !sheet.checked && 'Not yet checked against your codex.',
          unknown && 'A question mark means the value is missing.',
          conditional && '* Only applies sometimes. See your codex.',
        ].filter(Boolean).join(' ')}
      >
        <Card>
          {sheet.models.map((m) => (
            <div key={m.name} className="p-4">
              {sheet.models.length > 1 && <h3>{m.name}</h3>}
              <Numbers large values={['M', 'T', 'SV', 'W', 'LD', 'OC'].map((k) => [k, m[k]])} />
              {m.invuln && <p className="mt-3">Invulnerable save <strong className="font-semibold tabular-nums">{m.invuln}</strong></p>}
            </div>
          ))}
        </Card>
      </Section>

      <Weapons heading="Ranged weapons" weapons={sheet.ranged} skill="BS" onRule={setRule} />
      <Weapons heading="Melee weapons" weapons={sheet.melee} skill="WS" onRule={setRule} />

      <Section title="Abilities" note={sheet.abilities.some((a) => !a.summary) ? 'Names only. The full text is in your codex.' : null}>
        <Card>
          {sheet.coreAbilities.length > 0 && <div className="px-4 py-1"><Keywords items={sheet.coreAbilities} onRule={setRule} /></div>}
          {sheet.abilities.map((a) => (
            <div key={a.name} className="px-4 py-3">
              <p>{a.name}</p>
              {a.summary && <p className="text-sm text-muted">{a.summary}</p>}
            </div>
          ))}
        </Card>
      </Section>

      <UnitLinks title={sheet.attaches === 'support' ? 'Can support' : 'Can lead'} ids={sheet.attachesTo} faction={faction} linkTo={linkTo} />
      <UnitLinks title="Can be joined by" ids={ledBy} faction={faction} linkTo={linkTo} />

      <Section title="Keywords">
        <p className="px-4 text-muted">{[...sheet.keywords, ...sheet.factionKeywords].join(', ')}</p>
      </Section>

      <RuleSheet rule={rule} onClose={() => setRule(null)} />
    </>
  );
}
