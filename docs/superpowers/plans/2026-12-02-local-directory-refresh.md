# Bengaluru local directory refresh

**Goal** Keep pilot facility and public office contact records current from official sources.

1. Add a typed, checked-in fallback snapshot and source adapters for four published records. Test source matching, ordinary changes, telephone review, missing rows, and recovery.
2. Schedule a daily refresh that writes validated data to a dedicated data branch, with a workflow summary for exceptions and manual confirmation for a specific telephone change.
3. Read the refreshed snapshot from the server-rendered guide, display source and verification dates, and use the bundled snapshot if the published copy is unavailable.
4. Run the unit suite, lint, the production build, and a read-only refresh against the live source pages. Document coverage and activation.
