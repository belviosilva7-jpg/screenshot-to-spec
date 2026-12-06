# FootScope

- [x] Connect and verify a real football provider; load actual matches first (requires provider credential).
- [x] Calendar, date navigation, search, competition and status filters.
- [x] Cloud accounts, profiles and preferences.
- [x] Persist normalized provider data and synchronization history.
- [ ] Statistical analysis and versioned probabilities after real match data is verified.
- [ ] Immutable saved bulletins and automatic settlement.
- [ ] Prediction performance, Brier score and calibration.
- [ ] Protected administration and provider monitoring.
- [ ] Scheduled synchronization and AI explanations based only on verified statistics.
- [ ] Verify real signed-in flows and provider-backed end-to-end results.

## Provider integration

The server adapter calls the official football-data.org API directly and reads the token from the server-only `API_AUTH_TOKEN` environment variable. Do not commit real credentials. The sync endpoint is protected by `CRON_SECRET`.

The free provider plan may return delayed schedules/results and restrict competitions. Always use the competitions returned by the API as the source of truth.
