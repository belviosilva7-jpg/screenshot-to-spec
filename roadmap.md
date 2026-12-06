# FootScope

- [ ] Verify the direct football-data.org adapter in the deployed runtime using `API_AUTH_TOKEN`; the previous connector verified 13 competitions and imported 145 matches.
- [x] Calendar, date navigation, search, competition and status filters.
- [x] Cloud accounts, profiles and preferences.
- [x] Persist normalized provider data and synchronization history.
- [ ] Statistical analysis and versioned probabilities after real match history is available.
- [ ] Immutable saved bulletins and automatic settlement.
- [ ] Prediction performance, Brier score and calibration.
- [ ] Protected administration and provider monitoring.
- [ ] Activate scheduled synchronization after deployment secrets are configured.
- [ ] Verify real signed-in flows and provider-backed end-to-end results.

## Provider integration

The server adapter calls the official football-data.org API directly and reads the token from the server-only `API_AUTH_TOKEN` environment variable. Do not commit real credentials. The sync endpoint is protected by `CRON_SECRET`.

The GitHub Actions workflow runs every six hours once `FOOTSCOPE_URL` and `CRON_SECRET` are added as repository Actions secrets. The server also needs `API_AUTH_TOKEN` and its Supabase environment variables.

The free provider plan may return delayed schedules/results and restrict competitions. Always use the competitions returned by the API as the source of truth.
