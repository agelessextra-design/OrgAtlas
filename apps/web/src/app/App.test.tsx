import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App.js';
import { canonicalData } from './canonicalData.js';

describe('application shell and routes', () => {
  it('shows the OrgAtlas navigation and synthetic-data disclosure on every route', () => {
    render(<App data={canonicalData} initialEntries={['/routing']} />);

    expect(screen.getByRole('navigation', { name: /primary/i })).toBeInTheDocument();
    expect(screen.getAllByText('OrgAtlas').length).toBeGreaterThan(0);
    expect(screen.getByText('Synthetic demo data')).toBeInTheDocument();
  });

  it('renders an accessible routing composer at /routing', () => {
    render(<App data={canonicalData} initialEntries={['/routing']} />);

    expect(screen.getByRole('textbox', { name: 'What needs to be routed?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /route request/i })).toBeEnabled();
  });

  it('routes a request into an explainable owner, authority, coverage, evidence, and alternatives result', async () => {
    const user = userEvent.setup();
    render(<App data={canonicalData} initialEntries={['/route']} />);

    await user.type(screen.getByRole('textbox', { name: 'What needs to be routed?' }), 'A program needs equipment delivered before fiscal close.');
    await user.click(screen.getByRole('button', { name: /route request/i }));

    expect(await screen.findByRole('heading', { name: /route found/i })).toBeInTheDocument();
    expect(screen.getByText(/Procurement Services Supervisor/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /approval boundary/i })).toBeInTheDocument();
    expect(screen.getByText(/coverage does not transfer approval authority/i)).toBeInTheDocument();
    expect(screen.getByText(/why this route/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /alternative routes/i })).toBeInTheDocument();
    expect(screen.queryByText(/high confidence/i)).not.toBeInTheDocument();
    expect(screen.getByText(/does not infer an approver from the reporting chain/i)).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'What needs to be routed?' }), ' Updated');
    expect(screen.queryByRole('heading', { name: /route found/i })).not.toBeInTheDocument();
  });

  it('blocks active emergencies from the ordinary administrative queue', async () => {
    const user = userEvent.setup();
    const routingClient = {
      route: () => Promise.resolve({
        algorithmVersion: 'route-v1',
        recommendations: [],
        fallback: { reason: 'active-emergency' as const, suggestedDivisionIds: [] }
      })
    };
    render(<App data={canonicalData} initialEntries={['/route']} routingClient={routingClient} />);

    await user.type(screen.getByRole('textbox', { name: 'What needs to be routed?' }), 'A child is drowning in the pool right now.');
    await user.click(screen.getByRole('button', { name: /route request/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/not placed in an administrative queue/i);
    expect(screen.queryByRole('heading', { name: /route found/i })).not.toBeInTheDocument();
  });

  it('searches and filters all 75 directory people by role evidence', async () => {
    const user = userEvent.setup();
    render(<App data={canonicalData} initialEntries={['/directory']} />);

    expect(screen.getByText('75 people')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: /search people and roles/i }), 'forestry');
    expect(screen.getByRole('link', { name: /Sylvie Arbor/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Willow Parks/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(screen.getByText('75 people')).toBeInTheDocument();
  });

  it('renders a rich person profile at /people/:id', () => {
    render(<App data={canonicalData} initialEntries={['/people/P001']} />);

    expect(screen.getByRole('heading', { name: 'Willow Parks' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /decision authority/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /supervisor chain/i })).toBeInTheDocument();
    expect(screen.getByText('Back to directory results')).toBeInTheDocument();
  });

  it('shows a context-aware back-link from routing', () => {
    render(<App data={canonicalData} initialEntries={['/people/P001?from=route']} />);

    expect(screen.getByText('Back to routing desk')).toBeInTheDocument();
    expect(screen.queryByText('Back to directory results')).not.toBeInTheDocument();
  });

  it('renders the complete position description without inventing missing fields', () => {
    render(<App data={canonicalData} initialEntries={['/positions/P001']} />);

    expect(screen.getByRole('heading', { name: /position purpose/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /essential duties/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /responsibility and authority matrix/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /systems and work context/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /print position description/i })).toBeInTheDocument();
  });

  it('keeps the visual organization map and accessible tree selection equivalent', async () => {
    const user = userEvent.setup();
    const alphabetizedData = { ...canonicalData, people: [...canonicalData.people].sort((a, b) => a.name.localeCompare(b.name)) };
    render(<App data={alphabetizedData} initialEntries={['/org']} />);

    expect(screen.getByRole('region', { name: /visual organization map/i })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: /selected person/i })).toHaveTextContent('Willow Parks');
    expect(screen.getByRole('button', { name: /Willow Parks.*Director/i })).toHaveAttribute('data-selected', 'true');
    const director = screen.getByRole('treeitem', { name: /Willow Parks.*Director/i });
    await user.click(director);
    expect(director).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('complementary', { name: /selected person/i })).toHaveTextContent('Willow Parks');
  });

  it('opens a realistic practice case and reveals the model route only after comparison', async () => {
    const user = userEvent.setup();
    render(<App data={canonicalData} initialEntries={['/practice/S004']} />);

    expect(screen.getByText(/Program Lead <case04@example.invalid>/i)).toBeInTheDocument();
    expect(screen.getByText(/medium difficulty/i)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /model route/i })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText(/responsible role/i), 'P024');
    await user.selectOptions(screen.getByLabelText(/approval authority/i), 'none');
    await user.type(screen.getByLabelText(/routing rationale/i), 'Procurement services handles equipment purchases before fiscal close.');
    await user.click(screen.getByRole('button', { name: /compare decision/i }));
    expect(screen.getByRole('heading', { name: /model route/i })).toBeInTheDocument();
    expect(screen.getByText(/supervisor chain is escalation context only/i)).toBeInTheDocument();
  });

  it('shows provenance, limitations, preferences, and ambience off by default', () => {
    render(<App data={canonicalData} initialEntries={['/about']} />);

    expect(screen.getByText(/75 fictional people · 12 divisions · 55 practice scenarios/i)).toBeInTheDocument();
    expect(screen.getByText(/no authentication, editing, live directory/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ambience/i)).toHaveValue('off');
    expect(screen.getByRole('button', { name: /reset demo/i })).toBeInTheDocument();
  });

  it('restores the saved motion preference and preserves it through demo reset', async () => {
    const user = userEvent.setup();
    localStorage.setItem('civic-canopy-motion', 'reduced');
    localStorage.setItem('civic-canopy-practice', 'saved-progress');
    render(<App data={canonicalData} initialEntries={['/about']} />);

    expect(screen.getByRole('radio', { name: /reduced/i })).toBeChecked();
    expect(document.documentElement.dataset.motion).toBe('reduced');
    await user.click(screen.getByRole('button', { name: /reset demo/i }));
    await user.click(screen.getByRole('button', { name: /confirm reset/i }));

    expect(localStorage.getItem('civic-canopy-practice')).toBeNull();
    expect(localStorage.getItem('civic-canopy-motion')).toBe('reduced');
    localStorage.removeItem('civic-canopy-motion');
    delete document.documentElement.dataset.motion;
  });

  it('prefills the routing desk from a practice scenario without choosing a winner', async () => {
    const user = userEvent.setup();
    render(<App data={canonicalData} initialEntries={['/practice']} />);

    await user.click(screen.getByRole('link', { name: /year-end purchase request/i }));
    expect(screen.getByRole('heading', { name: /practice prompt/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /model route/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /route this request/i }));

    expect(screen.getByRole('textbox', { name: 'What needs to be routed?' })).toHaveValue(
      'A program needs equipment delivered before fiscal close.'
    );
    expect(screen.queryByText(/recommended owner/i)).not.toBeInTheDocument();
  });
});