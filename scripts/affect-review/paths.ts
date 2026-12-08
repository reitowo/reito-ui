import os from 'node:os';
import path from 'node:path';

export function previewDirectory() {
  const cache =
    process.env.LOCALAPPDATA || process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache');
  return process.env.RING_UI_AFFECT_PREVIEWS || path.join(cache, 'RingUI', 'affect-review');
}
