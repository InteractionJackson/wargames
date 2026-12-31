import { useState } from 'react';
import { ruleForKeyword } from '../data/rules.js';
import RuleSheet from './RuleSheet.jsx';
import { LinkRow, Section, Tag } from './ui.jsx';

const show = (value) => (value === '-' ? '–' : String(value).replace(/^-(?=\d)/, '−').replace('"', '″'));
const title = (keyword) => keyword.replace(/[A-Z][A-Z'’]+/g, (word) => word[0] + word.slice(1).toLowerCase());

function Numbers({ values, className = '' }) {
  return (
    <dl className={`grid grid-cols-[repeat(6,minmax(max-content,1fr))] text-center ${className}`}>
      {values.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-2 px-0.5">
          <dt className="font-medium text-muted">{label}</dt>
          <dd className="font-mono text-lg font-semibold whitespace-nowrap">{show(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Keywords({ items, onRule }) {
  return (
    <ul className="flex flex-wrap gap-x-1.5 gap-y-2.5 px-4">
      {items.map((item) => {
        const rule = ruleForKeyword(item);
        return <li key={item} className="flex"><Tag onClick={rule ? () => onRule(rule) : undefined}>{title(item)}</Tag></li>;
      })}
    </ul>
  );
}

function Weapons({ heading, weapons, skill, onRule }) {
  if (weapons.length === 0) return null;
  return (
    <Section title={heading} divided>
      {weapons.map((w, i) => (
        <div key={`${w.name}-${i}`} className="py-3">
          <div className="px-4">
            <h3>{w.name.replace(/ - /g, ' – ')}</h3>
            {w.usedBy && <p className="mt-0.5 text-sm text-muted">{w.usedBy.join(', ')}</p>}
          </div>
          <Numbers className="mt-2 py-2" values={[['R', w.range === 'Melee' ? '-' : w.range], ['A', w.A], [skill, w[skill]], ['S', w.S], ['AP', w.AP], ['D', w.D]]} />
          {w.keywords.length > 0 && <div className="mt-2"><Keywords items={w.keywords} onRule={onRule} /></div>}
        </div>
      ))}
    </Section>
  );
}

function UnitLinks({ title: heading, ids, faction, linkTo }) {
  const known = ids.filter((id) => faction.unitById[id]);
  if (known.length === 0) return null;
  return (
    <Section title={heading}>
      {known.map((id) => <LinkRow key={id} to={linkTo(id)} title={faction.unitById[id].name} />)}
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
        title="Stats" divided
        note={[
          !sheet.checked && 'Not yet checked against your codex.',
          unknown && 'A question mark means the value is missing.',
          conditional && '* Only applies sometimes. See your codex.',
        ].filter(Boolean).join(' ')}
      >
        {sheet.models.map((m) => (
          <div key={m.name} className="py-3">
            {sheet.models.length > 1 && <h3 className="mb-2 px-4">{m.name}</h3>}
            <Numbers values={['M', 'T', 'SV', 'W', 'LD', 'OC'].map((k) => [k, m[k]])} />
            {m.invuln && <p className="mt-3 px-4 text-muted">Invulnerable save <strong className="font-mono text-lg font-semibold text-ink">{m.invuln}</strong></p>}
          </div>
        ))}
      </Section>

      <Weapons heading="Ranged weapons" weapons={sheet.ranged} skill="BS" onRule={setRule} />
      <Weapons heading="Melee weapons" weapons={sheet.melee} skill="WS" onRule={setRule} />

      <Section title="Abilities" note={sheet.abilities.some((a) => !a.summary) ? 'Names only. The full text is in your codex.' : null}>
        {sheet.coreAbilities.length > 0 && <div className="py-3"><Keywords items={sheet.coreAbilities} onRule={setRule} /></div>}
        {sheet.abilities.map((a) => (
          <div key={a.name} className="px-4 py-3">
            <p className="font-medium">{a.name}</p>
            {a.summary && <p className="mt-0.5 text-muted">{a.summary}</p>}
          </div>
        ))}
      </Section>

      <UnitLinks title={sheet.attaches === 'support' ? 'Can support' : 'Can lead'} ids={sheet.attachesTo} faction={faction} linkTo={linkTo} />
      <UnitLinks title="Can be joined by" ids={ledBy} faction={faction} linkTo={linkTo} />

      <Section title="Keywords">
        <p className="px-4 pt-1 pb-4 text-muted">{[...sheet.keywords, ...sheet.factionKeywords].join(', ')}</p>
      </Section>

      <RuleSheet rule={rule} onClose={() => setRule(null)} />
    </>
  );
}
