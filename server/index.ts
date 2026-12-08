import { app } from './app.js';
import { PORT, isSupabaseConfigured } from './config.js';

app.listen(PORT, () => {
  console.log(
    `[Where Did I Park? API] Listening on http://localhost:${PORT} (mode: ${
      isSupabaseConfigured ? 'supabase' : 'demo'
    })`
  );
});
