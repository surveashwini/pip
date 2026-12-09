import { useEffect, useState } from 'react';
import { getHealth } from './lib/api';

function App() {
  const [status, setStatus] = useState('Connecting...');

  useEffect(() => {
    const controller = new AbortController();

    getHealth(controller.signal)
      .then((data) => {
        setStatus(
          data.status === 'ok'
            ? 'Connected'
            : 'Unavailable',
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('Disconnected');
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1>Pip</h1>
      <p>Your personal AI-powered life assistant.</p>
      <p>Backend status: {status}</p>
    </main>
  );
}

export default App;