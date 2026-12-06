# FootScope project instructions

- Make all project changes through GitHub commits on the existing repository.
- Do not use Lovable or other app-building services.
- Preserve the current TanStack Start, React, Supabase, and Drizzle architecture.
- Never commit API keys, access tokens, service-role keys, or real environment files.
- Keep football-data.org requests server-side and authenticate with the X-Auth-Token header.
- Only show competitions and matches returned by the configured provider or already persisted from verified provider responses.
- Do not fabricate match data, predictions, statistics, or provider connectivity.
- Keep database migrations additive and preserve existing records.
- Run tests and production build before describing a change as validated.
- Prediction probabilities must include their model version and input provenance; do not present a forecast when the sample is insufficient.
