// Flat re-exports for symbols shared across all screens
export * from './shared';

// Per-screen namespaced exports — avoids collisions on groups/decisions/STATUS/copilot etc.
export * as dashboard from './dashboard';
export * as warRoom from './warRoom';
export * as project from './project';
export * as calendar from './calendar';
export * as comms from './comms';
export * as stakeholderMap from './stakeholderMap';
export * as regulatory from './regulatory';
export * as reporting from './reporting';
export * as ciso from './ciso';
export * as trigger from './trigger';
export * as assessment from './assessment';
export * as team from './team';
export * as repo from './repo';
