import { useState } from 'react';
import { Link, Outlet, useMatch, useParams } from 'react-router-dom';
import Datasheet from '../components/Datasheet.jsx';
import RuleSheet, { RuleBody } from '../components/RuleSheet.jsx';
import Screen from '../components/Screen.jsx';
import SplitView from '../components/SplitView.jsx';
import { Card, LinkRow, SearchField, Section } from '../components/ui.jsx';
import { FACTIONS, getFaction, groupByRole } from '../data/index.js';
import { RULE_GROUPS, RULES } from '../data/rules.js';
import { plural } from '../lib/army.js';
import { matches } from '../lib/search.js';

const HOME = { to: '/reference', label: 'Reference' };
const groupSlug = (group) => group.name.toLowerCase().replaceAll(' ', '-');
const priceOf = (sheet) => sheet.tiers[0].sizes[0].points;

function Results({ query, onRule }) {
  const rules = RULES.filter((r) => matches(query, r.name));
  const units = FACTIONS.flatMap((f) => f.units.filter((u) => matches(query, u.name)).map((u) => ({ ...u, factionName: f.name })));
  if (rules.length + units.length === 0) return <p className="mt-8 text-muted">Nothing matches “{query}”.</p>;
  return (
    <>
      {rules.length > 0 && (
        <Section title="Rules">
          <Card as="ul">
            {rules.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => onRule(r)} className="min-h-14 w-full px-4 py-3 text-left text-accent -outline-offset-2">{r.name}</button>
              </li>
            ))}
          </Card>
        </Section>
      )}
      {units.length > 0 && (
        <Section title="Units">
          <Card>{units.map((u) => <LinkRow key={u.id} to={`/reference/${u.faction}/units/${u.id}`} title={u.name} detail={u.factionName} />)}</Card>
        </Section>
      )}
    </>
  );
}

export function ReferenceLayout() {
  const [query, setQuery] = useState('');
  const [rule, setRule] = useState(null);
  const atRoot = useMatch('/reference');
  const path = useMatch('/reference/:a/:b/*')?.params;
  const current = (a, b) => path?.a === a && path?.b === b;

  return (
    <div className="flex h-full flex-col">
      <SplitView
        showDetail={!atRoot}
        list={
          <Screen title="Reference">
            <SearchField value={query} onChange={setQuery} label="Search units and rules" />
            {query.trim() ? <Results query={query} onRule={setRule} /> : (
              <>
                {FACTIONS.map((f) => (
                  <Section key={f.id} title={f.name}>
                    <Card>
                      <LinkRow to={`/reference/${f.id}/units`} current={current(f.id, 'units')} title="Units" />
                      <LinkRow to={`/reference/${f.id}/detachments`} current={current(f.id, 'detachments')} title="Detachments" />
                    </Card>
                  </Section>
                ))}
                <Section title="Rules" note="Short reminders, not the full rules. Each links to the official text.">
                  <Card>
                    {RULE_GROUPS.map((g) => (
                      <LinkRow key={g.name} to={`/reference/rules/${groupSlug(g)}`} current={current('rules', groupSlug(g))} title={g.name} />
                    ))}
                  </Card>
                </Section>
              </>
            )}
            <RuleSheet rule={rule} onClose={() => setRule(null)} />
          </Screen>
        }
        detail={<Outlet />}
      />
    </div>
  );
}

export function ReferenceEmpty() {
  return <p className="grid h-full place-items-center p-6 text-muted">Choose something to look up.</p>;
}

export function ReferenceUnits() {
  const { faction: id } = useParams();
  const [query, setQuery] = useState('');
  const faction = getFaction(id);
  if (!faction) return <Screen title="Not found" back={HOME} />;
  const groups = groupByRole(faction.units.filter((u) => matches(query, u.name, u.chapter, u.role)));
  return (
    <Screen key={id} title={faction.name} back={HOME} backOnPhoneOnly>
      <SearchField value={query} onChange={setQuery} label="Search units" />
      {groups.length === 0 && <p className="mt-8 text-muted">No units match “{query}”.</p>}
      {groups.map((g) => (
        <Section key={g.name} title={g.name}>
          <Card>{g.items.map((u) => <LinkRow key={u.id} large to={`/reference/${id}/units/${u.id}`} title={u.name} detail={u.chapter} value={priceOf(u)} />)}</Card>
        </Section>
      ))}
    </Screen>
  );
}

const ordinal = (n) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;
const tierName = ({ from, to }) => (to === null ? `${ordinal(from)} onwards` : from === to ? `${ordinal(from)} unit` : `${ordinal(from)} to ${ordinal(to)}`);

function Prices({ sheet }) {
  const { tiers, wargear } = sheet;
  return (
    <Section title="Points">
      <Card className="px-4 py-2">
        <table className="w-full tabular-nums">
          {tiers.length > 1 && (
            <thead className="border-b border-line text-sm text-muted">
              <tr>
                <th className="py-2 text-left font-normal"><span className="sr-only">Size</span></th>
                {tiers.map((t) => <th key={t.from} className="py-2 pl-2 text-right font-normal">{tierName(t)}</th>)}
              </tr>
            </thead>
          )}
          <tbody>
            {tiers[0].sizes.map((s, i) => (
              <tr key={s.models}>
                <th className="py-2 text-left font-normal">{plural(s.models, 'model')}</th>
                {tiers.map((t) => <td key={t.from} className="py-2 pl-2 text-right font-semibold">{t.sizes[i].points}</td>)}
              </tr>
            ))}
            {wargear.map((w) => (
              <tr key={w.id}>
                <th className="py-2 text-left font-normal" colSpan={tiers.length}>{w.name}, each</th>
                <td className="py-2 pl-2 text-right font-semibold">+{w.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </Section>
  );
}

export function ReferenceUnit() {
  const { faction: id, unitId } = useParams();
  const faction = getFaction(id);
  const sheet = faction?.unitById[unitId];
  if (!sheet) return <Screen title="Not found" back={HOME} />;
  return (
    <Screen key={unitId} title={sheet.name} subtitle={sheet.chapter ?? sheet.role} back={{ to: `/reference/${id}/units`, label: faction.name }}>
      <Prices sheet={sheet} />
      <Datasheet sheet={sheet} faction={faction} linkTo={(other) => `/reference/${id}/units/${other}`} />
    </Screen>
  );
}

export function ReferenceDetachments() {
  const { faction: id } = useParams();
  const faction = getFaction(id);
  if (!faction) return <Screen title="Not found" back={HOME} />;
  return (
    <Screen key={id} title="Detachments" subtitle={faction.name} back={HOME} backOnPhoneOnly>
      <p className="mt-4 max-w-prose text-muted">
        Costs and enhancements only. Detachment rules and stratagems are in your codex.
      </p>
      <ul className="mt-6 space-y-4">
        {faction.detachments.map((d) => (
          <Card key={d.id} as="li" className="p-4 divide-y-0!">
            <h3>{d.name}</h3>
            <p className="text-sm text-muted">{[plural(d.dp, 'detachment point'), ...d.dispositions].join(', ')}</p>
            {d.unique && (
              <p className="text-sm text-muted">
                Can’t be combined with {faction.detachments.filter((o) => o.unique === d.unique && o.id !== d.id).map((o) => o.name).join(' or ') || `other ${d.unique} detachments`}
              </p>
            )}
            <dl className="mt-3 space-y-2">
              {d.enhancements.map((e) => (
                <div key={e.id} className="flex justify-between gap-3">
                  <dt>{e.name}{e.upgrade && <span className="text-muted"> (Upgrade)</span>}</dt>
                  <dd className="font-semibold tabular-nums">{e.points}</dd>
                </div>
              ))}
            </dl>
          </Card>
        ))}
      </ul>
      <Link to="/reference/rules/building-an-army" className="mt-4 inline-flex min-h-11 items-center px-4 text-accent">How enhancements work</Link>
    </Screen>
  );
}

export function ReferenceRules() {
  const { group: slug } = useParams();
  const group = RULE_GROUPS.find((g) => groupSlug(g) === slug);
  if (!group) return <Screen title="Not found" back={HOME} />;
  return (
    <Screen key={slug} title={group.name} back={HOME} backOnPhoneOnly>
      <ul className="mt-6 space-y-4">
        {group.rules.map((r) => (
          <Card key={r.id} as="li" className="p-4 divide-y-0!">
            <h3>{r.name}</h3>
            <RuleBody rule={r} />
          </Card>
        ))}
      </ul>
    </Screen>
  );
}
