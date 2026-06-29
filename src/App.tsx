import { useState } from 'react';
import { Home } from './screens/Home';
import { Settings } from './screens/Settings';
import { HowToPlay } from './screens/HowToPlay';
import { getMode } from './modes/registry';

type Route =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'howto' }
  | { name: 'mode'; id: string };

export function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const goHome = () => setRoute({ name: 'home' });

  if (route.name === 'mode') {
    const mode = getMode(route.id);
    if (mode) {
      const ModeComponent = mode.component;
      return <ModeComponent onExit={goHome} />;
    }
    return <Home onPlay={(id) => setRoute({ name: 'mode', id })} onOpenSettings={() => setRoute({ name: 'settings' })} onOpenHowTo={() => setRoute({ name: 'howto' })} />;
  }

  if (route.name === 'settings') return <Settings onBack={goHome} />;
  if (route.name === 'howto') return <HowToPlay onBack={goHome} />;

  return (
    <Home
      onPlay={(id) => setRoute({ name: 'mode', id })}
      onOpenSettings={() => setRoute({ name: 'settings' })}
      onOpenHowTo={() => setRoute({ name: 'howto' })}
    />
  );
}
