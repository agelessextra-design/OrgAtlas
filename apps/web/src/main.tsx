import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './app/App.js';
import { createHttpDataClient, createHttpRoutingClient, createHttpScenarioClient, type DemoData } from './app/data.js';

function Bootstrap() {
  const [data, setData] = useState<DemoData | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    createHttpDataClient().load().then((loaded) => { if (active) setData(loaded); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  if (error) return <main className="page"><h1>Demo dataset is unavailable.</h1><p>The live demo API could not be reached. No municipal system is affected.</p><button type="button" onClick={() => { globalThis.location.reload(); }}>Retry demo</button></main>;
  if (!data) return <main className="page" aria-busy="true"><h1>Opening the synthetic atlas…</h1><p>Loading fictional people, roles, and practice cases.</p></main>;
  return <App data={data} routingClient={createHttpRoutingClient()} scenarioClient={createHttpScenarioClient()} />;
}

const root = document.getElementById('root');
if (!root) throw new Error('Application root is missing.');
createRoot(root).render(<StrictMode><BrowserRouter><Bootstrap /></BrowserRouter></StrictMode>);
