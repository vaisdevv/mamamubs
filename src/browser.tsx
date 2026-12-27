import { hydrateRoot } from 'react-dom/client';
import { App } from './App';
import type { Path } from './contracts';
const root = document.getElementById('app')!;
const gate = root.dataset.gate === 'true';
hydrateRoot(root, <App path={gate ? '/' : (location.pathname as Path)} gate={gate} />);
