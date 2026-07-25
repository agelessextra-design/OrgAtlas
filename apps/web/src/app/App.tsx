import { useEffect, useRef, useState } from 'react';
import { MemoryRouter, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createLocalRoutingClient, createLocalScenarioClient, type DemoData, type Person, type RouteResult, type RoutingClient, type ScenarioClient } from './data.js';
import './styles.css';

export interface AppProps { initialEntries?: string[]; data: DemoData; routingClient?: RoutingClient; scenarioClient?: ScenarioClient }
const destinations = [['/route', 'Route a request'], ['/directory', 'People & roles'], ['/org', 'Organization map'], ['/practice', 'Practice inbox'], ['/about', 'About this demo']] as const;
const disclosure = 'Civic Canopy uses fictional people, contact details, requests, and policies for demonstration. Do not use this information for real municipal work.';

function ScrollReveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(typeof IntersectionObserver !== 'undefined' ? false : true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries: IntersectionObserverEntry[]) => {
      const first = entries[0];
      if (first?.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.08 });
    observer.observe(el);
    return () => { observer.disconnect(); };
  }, []);
  return <div ref={ref} data-visible={visible} data-reveal className={className} style={{ transitionDelay: `${String(delay)}ms` }}>{children}</div>;
}

function Avatar({ person, size = 'medium' }: { person: Person; size?: 'small' | 'medium' | 'large' }) {
  const initials = person.name.split(' ').map((word) => word[0]).join('').slice(0, 2);
  let hash = 0;
  for (const character of person.avatarSeed) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return <span className={`avatar avatar-${size} motif-${String(hash % 4)}`} aria-hidden="true"><span>{initials}</span></span>;
}

function RoutingClearing() {
  return <svg className="routing-clearing" viewBox="0 0 640 400" aria-hidden="true" focusable="false">
    <g className="contours"><path d="M-20 80 C110 15 200 145 330 76 S520 20 670 92"/><path d="M-20 150 C80 92 180 210 300 142 S510 74 670 170"/><path d="M-20 235 C100 170 230 290 350 214 S540 150 670 250"/><path d="M-20 330 C120 250 260 380 410 300 S560 270 670 330"/></g>
    <path className="route-line" d="M70 330 C170 285 190 240 275 230 S380 190 430 142 S515 88 570 70"/><path className="creek-line" d="M275 230 C360 270 465 278 620 245"/>
    <g className="markers"><rect x="170" y="273" width="10" height="10" rx="2"/><rect x="270" y="225" width="10" height="10" rx="2"/><rect x="425" y="137" width="10" height="10" rx="2"/><circle cx="570" cy="70" r="14" fill="none"/></g>
  </svg>;
}

function RoutePage({ data, client }: { data: DemoData; client: RoutingClient }) {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [result, setResult] = useState<RouteResult | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const runRoute = async () => {
    const request = query.trim();
    if (request.length < 3) return;
    setStatus('loading');
    setResult(null);
    setSubmittedQuery(null);
    try { setResult(await client.route(request)); setSubmittedQuery(request); setStatus('idle'); } catch { setStatus('error'); }
  };
  const examples = ['A youth league says the field lights failed before tonight’s game.', 'Who can approve an emergency pool closure?', 'A program needs equipment delivered before fiscal close.'];
  const primary = result?.recommendations[0];
  const backup = primary ? data.people.find((person) => person.id === primary.person.backupId) : undefined;

  return <section className="page route-page">
    <ScrollReveal><header className="page-intro split-intro"><div><p className="eyebrow">Responsibility atlas</p><h1>Route a request</h1><p>Describe the request, decision, location, and urgency. Civic Canopy will show a responsible role and the evidence behind the route.</p></div><RoutingClearing /></header></ScrollReveal>
    <form className="composer" onSubmit={(event) => { event.preventDefault(); void runRoute(); }}>
      <label htmlFor="route-query">What needs to be routed?</label>
      <textarea id="route-query" aria-describedby="route-hint" value={query} onChange={(event) => { setQuery(event.target.value); setResult(null); setSubmittedQuery(null); setStatus('idle'); }} onKeyDown={(event) => { if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) event.currentTarget.form?.requestSubmit(); }} />
      <div className="composer-footer"><p id="route-hint">Describe the request, decision, location, and urgency if known. <span className="keyboard">⌘/Ctrl + Enter</span></p><button className="primary" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Routing request…' : 'Route request'}</button></div>
    </form>
    {!result && status !== 'error' && <section className="examples" aria-labelledby="examples-title"><h2 id="examples-title">Try an example</h2>{examples.map((example) => <button key={example} type="button" onClick={() => { setQuery(example); }}>{example}</button>)}</section>}
    {status === 'error' && <div className="alert" role="alert"><strong>Demo routing is unavailable.</strong><p>Your request is preserved. Retry or browse people and roles.</p><button type="button" onClick={() => { void runRoute(); }}>Retry route</button> <NavLink to="/directory">Browse people and roles</NavLink></div>}
    <div className="sr-only" aria-live="polite">{status === 'loading' ? 'Routing in progress' : primary ? `Route found: ${primary.person.title}` : ''}</div>
    {result && !primary && result.fallback?.reason === 'active-emergency' && <section className="alert emergency-stop" role="alert"><h2>Active emergency not routed</h2><p>Do not use Civic Canopy for an active emergency. Follow your organization’s established emergency procedures and contact the appropriate emergency service. This request was not placed in an administrative queue.</p></section>}
    {result && !primary && result.fallback?.reason !== 'active-emergency' && <section className="empty-state"><h2>No strong route found</h2><p>Add a service, location, decision, or urgency detail, or browse the directory.</p><NavLink to="/directory">Browse people and roles</NavLink></section>}
    {primary && <ScrollReveal delay={120}><article className="route-result">
      <header className="result-header"><div><p className="eyebrow">Deterministic result · <span>Evidence-ranked match</span></p><h2>Route found</h2></div><button className="tertiary" type="button" onClick={() => { setResult(null); }}>Clear route</button></header>
      <div className="interpreted"><strong>Submitted request</strong><p>{submittedQuery}</p></div>
      <div className="route-grid"><div className="route-sequence">
        <section className="route-step"><span className="step-marker">1</span><div><p className="eyebrow">Responsible for the work</p><div className="identity-row"><Avatar person={primary.person}/><div><h3>{primary.person.name}</h3><p>{primary.person.title}</p><p className="muted">{primary.person.division}</p></div></div><div className="actions"><NavLink to={`/people/${primary.person.id}?from=route`}>Open person</NavLink><NavLink to={`/positions/${primary.person.id}`}>View position description</NavLink></div></div></section>
        <section className="route-step authority"><span className="step-marker diamond">2</span><div><h3>Approval boundary</h3><p>{primary.person.decisionRights}</p><p className="limit">{primary.person.approvalLimits}</p><p><strong>Approval authority:</strong> Use the documented rights and limits above. Civic Canopy does not infer an approver from the reporting chain.</p></div></section>
        <section className="route-step"><span className="step-marker ring">3</span><div><h3>If the primary contact is unavailable</h3>{backup ? <><p><strong>{backup.name}</strong> — {backup.title}</p><p>{primary.person.backupScope ?? primary.person.backupReason}</p></> : <p>No designated backup in this demo dataset.</p>}<p className="authority-note">Coverage does not transfer approval authority. The backup acts only within their own current written delegation.</p></div></section>
      </div><aside className="contact-panel"><h3>Synthetic contact</h3><dl><dt>Email</dt><dd>{primary.person.email}</dd><dt>Extension</dt><dd>{primary.person.phoneExtension}</dd><dt>Location</dt><dd>{primary.person.location}</dd></dl><NavLink className="primary action-link" to={`/people/${primary.person.id}?from=route`}>Open responsible role</NavLink></aside></div>
      <details className="evidence" open><summary>Why this route</summary><h3>Matched responsibilities</h3><ul>{(primary.explanation.matchedResponsibilities.length ? primary.explanation.matchedResponsibilities : [primary.person.portfolio]).slice(0, 3).map((item) => <li key={item}>{item}</li>)}</ul><h3>Reasoning</h3><p>The request shares plain-language service evidence with this role’s documented portfolio. Ranking is deterministic and does not use an external AI service.</p></details>
      <section className="alternatives"><h3>Alternative routes</h3>{result.recommendations.slice(1).length ? <ol>{result.recommendations.slice(1).map((item) => <li key={item.person.id}><NavLink to={`/people/${item.person.id}`}>{item.person.name} — {item.person.title}</NavLink><span>{item.person.division}</span></li>)}</ol> : <p>No meaningful alternative met the evidence threshold.</p>}</section>
    </article></ScrollReveal>}
  </section>;
}

function DirectoryPage({ people }: { people: Person[] }) {
  const [query, setQuery] = useState(''); const normalized = query.trim().toLowerCase();
  const results = people.filter((person) => [person.name, person.title, person.division, person.portfolio, person.decisionRights, person.approvalLimits, ...person.keyDuties, ...person.keywords].join(' ').toLowerCase().includes(normalized));
  return <section className="page"><ScrollReveal><header className="page-intro"><p className="eyebrow">Directory</p><h1>People & roles</h1><p>Find a person by name, role, division, responsibility, service, or authority.</p></header></ScrollReveal><div className="search-row"><label htmlFor="directory-search">Search people and roles</label><input id="directory-search" type="search" value={query} onChange={(event) => { setQuery(event.target.value); }} /></div><div className="result-tools"><strong>{results.length} people</strong><button className="tertiary" type="button" onClick={() => { setQuery(''); }}>Clear filters</button></div>{results.length ? <div className="directory-list" data-stagger>{results.map((person) => <article className="person-row" key={person.id}><Avatar person={person}/><div><h2><NavLink to={`/people/${person.id}`}>{person.name}</NavLink></h2><p>{person.title}</p><p className="muted">{person.portfolio}</p></div><dl><dt>Division</dt><dd>{person.division}</dd><dt>Level</dt><dd>{person.level}</dd><dt>Coverage</dt><dd>{person.backupId ? 'Backup designated' : 'No designated backup'}</dd></dl></article>)}</div> : <div className="empty-state"><h2>No people or roles match these filters.</h2><p>Clear the active search to browse the directory.</p><button className="primary" type="button" onClick={() => { setQuery(''); }}>Clear filters</button></div>}</section>;
}

const practiceStorageKey = 'civic-canopy-practice';
function reviewedPracticeIds(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(practiceStorageKey) ?? '[]');
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}

function PracticePage({ data }: { data: DemoData }) {
  const reviewed = new Set(reviewedPracticeIds());
  return <section className="page"><ScrollReveal><header className="page-intro"><p className="eyebrow">Guided learning · {reviewed.size} of {data.scenarios.length} reviewed</p><h1>Practice inbox</h1><p>Open a synthetic case, inspect the intake, and decide when you are ready to compare.</p></header></ScrollReveal><div className="inbox" data-stagger>{data.scenarios.map((scenario) => <ScrollReveal key={scenario.id} className="message-row"><div className="unread-marker" aria-label={reviewed.has(scenario.id) ? 'Reviewed' : 'Not started'}/><div><p className="sender">{scenario.sender ?? 'Synthetic request'}</p><h2><NavLink to={`/practice/${scenario.id}`}>{scenario.subject ?? scenario.title}</NavLink></h2><p>{scenario.messageBody ?? scenario.situation}</p><NavLink to={`/practice/${scenario.id}`}>Inspect intake</NavLink></div><span className="difficulty">{scenario.difficulty ?? 'Unrated'}</span></ScrollReveal>)}</div></section>;
}

function PracticeDetail({ data, client }: { data: DemoData; client: ScenarioClient }) {
  const { scenarioId } = useParams(); const navigate = useNavigate();
  const scenario = data.scenarios.find((item) => item.id === scenarioId);
  const [ownerId, setOwnerId] = useState(''); const [approverId, setApproverId] = useState('');
  const [rationale, setRationale] = useState(''); const [answer, setAnswer] = useState<typeof scenario>(undefined);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  if (!scenario) return <section className="page empty-state"><h1>Practice case not found</h1><NavLink to="/practice">Back to practice inbox</NavLink></section>;
  const expected = data.people.find((person) => person.id === answer?.expectedPrimaryOwnerId);
  const backup = data.people.find((person) => person.id === answer?.expectedBackupId);
  const approver = answer?.expectedApproverId ? data.people.find((person) => person.id === answer.expectedApproverId) : undefined;
  const choice = data.people.find((person) => person.id === ownerId);
  const authorityChoice = approverId === 'none' ? 'No separate approver' : data.people.find((person) => person.id === approverId)?.name;
  const expectedApproverChoice = answer?.expectedApproverId ?? 'none';
  const aligned = ownerId === answer?.expectedPrimaryOwnerId && approverId === expectedApproverChoice;
  const prefill = scenario.situation.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() ?? scenario.situation;
  const compare = async () => {
    setStatus('loading'); setAnswer(undefined);
    try {
      const revealed = await client.reveal(scenario.id);
      const reviewed = new Set(reviewedPracticeIds()); reviewed.add(scenario.id);
      localStorage.setItem(practiceStorageKey, JSON.stringify([...reviewed].sort()));
      setAnswer(revealed); setStatus('idle');
    } catch { setStatus('error'); }
  };
  return <section className="page practice-detail"><NavLink to="/practice">Back to practice inbox</NavLink><header className="message-header"><p className="sender">{scenario.sender ?? 'Synthetic request'}</p><h1>{scenario.subject ?? scenario.title}</h1><span className="difficulty">{scenario.difficulty ?? 'Unrated'} difficulty</span></header><article className="message-body"><p>{scenario.messageBody ?? scenario.situation}</p><h2>Practice prompt</h2><p>{scenario.practicePrompt}</p><h2>Information to inspect</h2><ul>{scenario.requiredIntakeFields.map((field) => <li key={field}>{field}</li>)}</ul></article><form className="decision-panel" onSubmit={(event) => { event.preventDefault(); void compare(); }}><h2>Make your route</h2><label htmlFor="practice-owner">Responsible role</label><select id="practice-owner" value={ownerId} onChange={(event) => { setOwnerId(event.target.value); setAnswer(undefined); }}><option value="">Choose a role</option>{data.people.map((person) => <option key={person.id} value={person.id}>{person.name} — {person.title}</option>)}</select><label htmlFor="practice-approver">Approval authority</label><select id="practice-approver" value={approverId} onChange={(event) => { setApproverId(event.target.value); setAnswer(undefined); }}><option value="">Choose authority</option><option value="none">No separate approver</option>{data.people.map((person) => <option key={person.id} value={person.id}>{person.name} — {person.title}</option>)}</select><label htmlFor="practice-rationale">Routing rationale</label><textarea id="practice-rationale" value={rationale} onChange={(event) => { setRationale(event.target.value); setAnswer(undefined); }} /><button className="primary" type="submit" disabled={!ownerId || !approverId || rationale.trim().length < 10 || status === 'loading'}>{status === 'loading' ? 'Comparing…' : 'Compare decision'}</button><button className="secondary" type="button" onClick={() => { void navigate(`/route?q=${encodeURIComponent(prefill)}`); }}>Route this request</button>{status === 'error' && <p className="alert" role="alert">The model route could not be revealed. Your decision is preserved; retry comparison.</p>}</form>{answer && <section className="feedback" aria-live="polite"><h2>{aligned ? 'Aligned with the expected route' : 'Review one routing distinction'}</h2><div className="compare-grid"><div><h3>Your decision</h3><p>{choice?.name} — {choice?.title}</p><p>Authority: {authorityChoice}</p><p>Rationale: {rationale}</p></div><div><h3>Model route</h3><p><strong>{expected?.name}</strong> — {expected?.title}</p><p>Continuity backup: {backup?.name} — {backup?.title}</p><p>{approver ? `Explicit approver: ${approver.name} — ${approver.title}` : 'No separate approver is named. The supervisor chain is escalation context only.'}</p></div></div><h3>Why</h3><p>{answer.routingReason}</p><h3>Authority caution</h3><p className="authority-note">{answer.cautionAuthorityNote}</p></section>}</section>;
}

function chainFor(people: Person[], person: Person): Person[] { const chain: Person[] = []; let managerId = person.reportsTo; while (managerId) { const manager = people.find((item) => item.id === managerId); if (!manager) break; chain.push(manager); managerId = manager.reportsTo; } return chain; }
function OrgPage({ people }: { people: Person[] }) {
  const [selectedId, setSelectedId] = useState(people.find((person) => person.reportsTo === null)?.id ?? people[0]?.id ?? ''); const [view, setView] = useState<'visual' | 'list'>('visual'); const selected = people.find((person) => person.id === selectedId);
  const levelFor = (person: Person) => chainFor(people, person).length + 1;
  return <section className="page org-page"><ScrollReveal><header className="page-intro"><p className="eyebrow">75 roles · accessible hierarchy</p><h1>Organization map</h1><p>Explore reporting relationships. Selection is marked by outline, shape, and text.</p></header></ScrollReveal><div className="view-switch" role="group" aria-label="Organization view"><button type="button" aria-pressed={view === 'visual'} onClick={() => { setView('visual'); }}>Visual map</button><button type="button" aria-pressed={view === 'list'} onClick={() => { setView('list'); }}>Hierarchy list</button></div><div className="org-layout"><div className="org-stage"><div role="region" aria-label="Visual organization map" hidden={view !== 'visual'}><div className="org-canvas">{people.filter((person) => levelFor(person) <= 3).map((person) => <button className="org-node" type="button" key={person.id} data-selected={person.id === selectedId} onClick={() => { setSelectedId(person.id); }}><Avatar person={person} size="small"/><strong>{person.name}</strong><span>{person.title}</span><small>{person.level} · {person.division}</small></button>)}</div></div><div hidden={view !== 'list'}><h2>Department hierarchy</h2></div><div className="org-outline" role="tree" aria-label="Department hierarchy">{people.map((person) => <button type="button" role="treeitem" aria-level={levelFor(person)} aria-selected={person.id === selectedId} style={{ paddingInlineStart: `${String(Math.min(levelFor(person), 5) * 12)}px` }} key={person.id} onClick={() => { setSelectedId(person.id); }}>{person.name} — {person.title} · {person.level} · {person.division}</button>)}</div></div>{selected && <aside className="inspector" aria-label="Selected person"><p className="eyebrow">Selected role</p><Avatar person={selected} size="large"/><h2>{selected.name}</h2><p>{selected.title}</p><p>{selected.division} · {selected.level}</p><dl><dt>Reports to</dt><dd>{people.find((person) => person.id === selected.reportsTo)?.name ?? 'Department executive authority'}</dd><dt>Direct reports</dt><dd>{people.filter((person) => person.reportsTo === selected.id).length}</dd><dt>Continuity backup</dt><dd>{people.find((person) => person.id === selected.backupId)?.name ?? 'Not designated'}</dd></dl><p>{selected.portfolio}</p><NavLink to={`/people/${selected.id}?from=org`}>Open full profile</NavLink></aside>}</div></section>;
}

function PersonPage({ people }: { people: Person[] }) {
  const { personId } = useParams(); const [searchParams] = useSearchParams(); const person = people.find((item) => item.id === personId);
  if (!person) return <section className="page empty-state"><h1>Person not found</h1><p>This synthetic person is not in the current demo dataset.</p><NavLink to="/directory">Browse people and roles</NavLink></section>;
  const chain = chainFor(people, person); const backup = people.find((item) => item.id === person.backupId); const reports = people.filter((item) => item.reportsTo === person.id);
  return <article className="page profile"><NavLink to={searchParams.get('from') === 'route' ? '/route' : searchParams.get('from') === 'org' ? '/org' : '/directory'}>{searchParams.get('from') === 'route' ? 'Back to routing desk' : searchParams.get('from') === 'org' ? 'Back to organization map' : 'Back to directory results'}</NavLink><header className="profile-header"><div className="identity-row"><Avatar person={person} size="large"/><div><p className="eyebrow">Synthetic person profile</p><h1>{person.name}</h1><p>{person.pronouns} · {person.title}</p><p>{person.division} · {person.level}</p></div></div><div><dl className="contact-list"><dt>Email</dt><dd>{person.email}</dd><dt>Extension</dt><dd>{person.phoneExtension}</dd><dt>Location</dt><dd>{person.location}</dd></dl><p className="muted">Fictional contact details for this demo.</p></div></header><nav className="section-nav" aria-label="Profile sections"><a href="#overview">Overview</a><a href="#responsibilities">Responsibilities</a><a href="#authority">Authority</a><a href="#reporting">Reporting & coverage</a></nav><div className="profile-grid"><div><section id="overview"><h2>Purpose</h2><p>{person.purpose}</p><p>{person.jobSummary}</p><h3>Field note</h3><p>{person.funFact}</p></section><section id="responsibilities"><h2>Responsibilities</h2><p>{person.portfolio}</p><ol>{person.keyDuties.map((duty) => <li key={duty}>{duty}</li>)}</ol><h3>Information stewarded</h3><ul>{person.informationOwned.map((item) => <li key={item}>{item}</li>)}</ul><h3>Common questions</h3><ul>{person.commonQuestions.map((item) => <li key={item}>{item}</li>)}</ul></section><section id="authority"><h2>Decision authority</h2><h3>Decision rights</h3><p>{person.decisionRights}</p><h3>Approval limits</h3><p className="limit">{person.approvalLimits}</p><h3>Escalation triggers</h3><ul>{person.escalationTriggers.map((item) => <li key={item}>{item}</li>)}</ul><p>Delegated limits are fictional training data.</p></section></div><aside id="reporting"><h2>Supervisor chain</h2><ol>{chain.map((manager) => <li key={manager.id}><NavLink to={`/people/${manager.id}`}>{manager.name} — {manager.title}</NavLink></li>)}</ol><h2>Backup contact</h2>{backup ? <NavLink to={`/people/${backup.id}`}>{backup.name} — {backup.title}</NavLink> : <p>No designated backup in this demo dataset.</p>}<p>{person.backupScope}</p><p>{person.backupReason}</p><p className="authority-note">{person.backupAuthorityLimit ?? 'Continuity coverage only; authority follows the stated role limits.'}</p><h2>Direct reports</h2><p>{reports.length} roles report directly to this position.</p></aside></div><NavLink className="primary action-link" to={`/positions/${person.id}`}>View position description</NavLink></article>;
}

const sections: Array<[keyof Person, string]> = [['decisionRights', 'Decision rights'], ['approvalLimits', 'Approval limits'], ['informationOwned', 'Information stewardship'], ['systems', 'Systems and work context'], ['recurringRhythms', 'Recurring rhythms'], ['successMeasures', 'Success measures'], ['escalationTriggers', 'Escalation triggers'], ['commonQuestions', 'Common questions']];
function PositionPage({ people }: { people: Person[] }) {
  const { personId } = useParams(); const person = people.find((item) => item.id === personId); if (!person) return <section className="page empty-state"><h1>Position description unavailable</h1><p>This position description is not available in the current demo dataset.</p><NavLink to="/directory">Browse people and roles</NavLink></section>; const manager = people.find((item) => item.id === person.reportsTo);
  return <article className="page position-document"><header><p className="eyebrow">Position description</p><h1>{person.title}</h1><p>{person.division} · {person.level}</p><p>Incumbent: <NavLink to={`/people/${person.id}`}>{person.name}</NavLink></p><p>Reports to: {manager ? `${manager.name} — ${manager.title}` : 'Department executive authority'}</p><div className="actions"><button type="button" onClick={() => { globalThis.print(); }}>Print position description</button><NavLink to={`/people/${person.id}`}>Open incumbent profile</NavLink></div></header><section><h2>Position purpose</h2><p>{person.purpose}</p></section><section><h2>Job summary</h2><p>{person.jobSummary}</p></section><section><h2>Essential duties</h2><ol>{person.keyDuties.map((item) => <li key={item}>{item}</li>)}</ol></section><section><h2>Responsibility and authority matrix</h2><div className="table-wrap"><table><thead><tr><th>Work area</th><th>Role in work</th><th>Authority / boundary</th><th>Escalation</th></tr></thead><tbody><tr><td>{person.portfolio}</td><td>Responsible for coordination and operating record</td><td>{person.approvalLimits}</td><td>{person.escalationTriggers[0] ?? 'Not separately specified in this demo data'}</td></tr></tbody></table></div></section>{sections.map(([field, title]) => { const value = person[field]; return <section key={field}><h2>{title}</h2>{Array.isArray(value) ? <ul>{value.map((item) => <li key={item}>{item}</li>)}</ul> : <p>{String(value)}</p>}{field === 'systems' && <p>Primary location: {person.location}</p>}</section>; })}</article>;
}

function AboutPage({ data }: { data: DemoData }) {
  const navigate = useNavigate(); const [motion, setMotion] = useState(() => {
    const saved = localStorage.getItem('civic-canopy-motion');
    return saved === 'reduced' || saved === 'full' ? saved : 'system';
  }); const [confirming, setConfirming] = useState(false); const resetRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { document.documentElement.dataset.motion = motion; }, [motion]);
  const reset = () => { localStorage.removeItem('civic-canopy-practice'); setConfirming(false); resetRef.current?.focus(); void navigate('/route'); };
  return <section className="page about"><ScrollReveal><header className="page-intro"><p className="eyebrow">R1 · Synthetic Atlas</p><h1>About this demo</h1><p>Civic Canopy demonstrates an explainable municipal responsibility atlas using entirely fictional records.</p></header></ScrollReveal><p className="composition">{data.people.length} fictional people · {data.divisions.length} divisions · {data.scenarios.length} practice scenarios</p><section><h2>What Civic Canopy demonstrates</h2><p>It connects plain-language intake to responsible roles, approval boundaries, continuity coverage, position descriptions, and organizational context.</p></section><section><h2>Synthetic data and limitations</h2><p>{disclosure}</p><p>No authentication, editing, live directory, HRIS, ticketing, messaging, policy authority, or external AI service is present. Results are deterministic training examples, not legal or operational direction.</p></section><section><h2>Accessibility preferences</h2><fieldset><legend>Motion</legend>{['system', 'reduced', 'full'].map((option) => <label key={option}><input type="radio" name="motion" value={option} checked={motion === option} onChange={() => { setMotion(option); document.documentElement.dataset.motion = option; localStorage.setItem('civic-canopy-motion', option); }}/>{option[0]?.toUpperCase()}{option.slice(1)}</label>)}</fieldset><p>Ambience is off by default and can be changed from the global utility bar. Audio is optional and never carries information.</p></section><section><h2>Keyboard shortcuts</h2><dl><dt>Route request</dt><dd>Command or Control + Enter</dd><dt>Skip to content</dt><dd>Tab, then activate Skip to main content</dd></dl></section><section><h2>Reset this demo</h2><p>Clear route, directory, map, and practice state stored on this device. Accessibility preferences remain unless changed directly.</p><button className="danger" ref={resetRef} type="button" onClick={() => { setConfirming(true); }}>Reset demo</button>{confirming && <div className="confirm" role="dialog" aria-modal="true" aria-labelledby="reset-title"><h3 id="reset-title">Reset local demo state?</h3><p>This clears practice progress and saved workflow state. It does not change the synthetic dataset.</p><button type="button" onClick={() => { setConfirming(false); resetRef.current?.focus(); }}>Cancel</button><button className="danger" type="button" onClick={reset}>Confirm reset</button></div>}</section></section>;
}

function AmbienceControl() {
  const [level, setLevel] = useState<'off' | 'quiet' | 'standard'>('off'); const audioRef = useRef<{ context: AudioContext; oscillator: OscillatorNode; gain: GainNode } | null>(null); const [available, setAvailable] = useState(true);
  const change = (next: 'off' | 'quiet' | 'standard') => { if (next === 'off') { const audio = audioRef.current; if (audio) { audio.gain.gain.setTargetAtTime(0, audio.context.currentTime, 0.08); audio.oscillator.stop(audio.context.currentTime + 0.36); void audio.context.close(); audioRef.current = null; } setLevel('off'); return; } const Constructor = Reflect.get(globalThis, 'AudioContext') as typeof AudioContext | undefined; if (!Constructor) { setAvailable(false); setLevel('off'); return; } if (!audioRef.current) { const context = new Constructor(); const oscillator = context.createOscillator(); const gain = context.createGain(); oscillator.type = 'sine'; oscillator.frequency.value = 82; gain.gain.value = 0; oscillator.connect(gain).connect(context.destination); oscillator.start(); audioRef.current = { context, oscillator, gain }; } audioRef.current.gain.gain.setTargetAtTime(next === 'quiet' ? 0.012 : 0.022, audioRef.current.context.currentTime, 0.1); setLevel(next); };
  useEffect(() => () => { const audio = audioRef.current; if (audio) { audio.oscillator.stop(); void audio.context.close(); } }, []);
  return <label className="ambience">Ambience<select aria-label="Ambience" value={level} onChange={(event) => { change(event.target.value as 'off' | 'quiet' | 'standard'); }}><option value="off">Off</option><option value="quiet">Quiet</option><option value="standard">Standard</option></select>{!available && <span>Audio unavailable</span>}</label>;
}

function Shell({ data, routingClient, scenarioClient }: { data: DemoData; routingClient: RoutingClient; scenarioClient: ScenarioClient }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to main content</a><aside className={`rail ${menuOpen ? 'open' : ''}`}><div className="brand"><span className="brand-mark">CC</span><strong>Civic Canopy</strong><button className="menu-close" type="button" onClick={() => { setMenuOpen(false); }}>Close</button></div><nav aria-label="Primary navigation">{destinations.map(([to, label]) => <NavLink key={to} to={to} onClick={() => { setMenuOpen(false); }}>{label}</NavLink>)}</nav><p className="rail-note">Fictional municipal responsibility atlas</p></aside><header className="mobile-header"><button type="button" aria-expanded={menuOpen} aria-label="Open navigation" onClick={() => { setMenuOpen(true); }}>Menu</button><strong>Civic Canopy</strong><span>Synthetic demo data</span></header><div className="workspace"><header className="utility"><button className="synthetic-badge" type="button" title={disclosure}>◇ Synthetic demo data</button><AmbienceControl/><NavLink to="/about">Accessibility & reset</NavLink></header><div className="first-run"><strong>Synthetic demonstration.</strong> No entries represent real employees or policy. <NavLink to="/about">Review limitations</NavLink></div><main id="main-content"><Routes><Route path="/routing" element={<Navigate to="/route" replace/>}/><Route path="/people" element={<Navigate to="/directory" replace/>}/><Route path="/route" element={<RoutePage data={data} client={routingClient}/>}/><Route path="/directory" element={<DirectoryPage people={data.people}/>}/><Route path="/people/:personId" element={<PersonPage people={data.people}/>}/><Route path="/positions/:personId" element={<PositionPage people={data.people}/>}/><Route path="/org" element={<OrgPage people={data.people}/>}/><Route path="/practice" element={<PracticePage data={data}/>}/><Route path="/practice/:scenarioId" element={<PracticeDetail data={data} client={scenarioClient}/>}/><Route path="/about" element={<AboutPage data={data}/>}/><Route path="/" element={<Navigate to="/route" replace/>}/><Route path="*" element={<section className="page empty-state"><h1>Page not found</h1><NavLink to="/route">Return to routing desk</NavLink></section>}/></Routes></main><footer><p>Synthetic demo data. {disclosure}</p></footer></div></div>;
}

export function App({ initialEntries, data, routingClient, scenarioClient }: AppProps) { const shell = <Shell data={data} routingClient={routingClient ?? createLocalRoutingClient(data)} scenarioClient={scenarioClient ?? createLocalScenarioClient(data)}/>; return initialEntries ? <MemoryRouter initialEntries={initialEntries}>{shell}</MemoryRouter> : shell; }
