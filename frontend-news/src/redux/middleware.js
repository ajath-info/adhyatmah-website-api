/* Core */
import { createLogger } from 'redux-logger';

const middleware = [
  createLogger({
    duration: true,
    timestamp: false,
    collapsed: true,
    colors: {
      title: () => '#139BFE',
      prevState: () => '#1C5FAF',
      action: () => '#149945',
      nextState: () => '#A47104',
      error: () => '#ff0005'
    },
    predicate: () => typeof window !== 'undefined' && process.env.NODE_ENV !== 'production'
  })
];

// The logger formats and prints every action (including redux-persist's
// frequent persist/PERSIST) to the console. In production that is wasted
// main-thread work on every interaction (hurts INP) and noisy, so it only
// runs in development.

export { middleware };
