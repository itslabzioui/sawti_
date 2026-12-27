# Reference only. Do not deploy over the production Studio path. This adapter needs the shared frontend, not the personal build.
# Timasla Studio
Separate Cloudflare Worker for timasla.com/studio and its descendants. No homepage, DNS or existing deployment changes are included. GitHub Pages alone cannot execute this backend.

1. Keep this entire directory outside the current site's public document root. Use studio as the Worker project root. Publish only public/ as assets. Never publish the repository root as static files.
2. Check existing Worker routes for conflicts first. Bind a new private R2 bucket timasla-studio-private. This instance starts empty.
3. Before enabling routes, set STUDIO_OWNER to your lowercase owner email and STUDIO_USERS to a secret JSON map from lowercase emails to unique random ASCII passphrases of at least 32 characters. Store both in Cloudflare secrets. Never commit credentials. Use a dedicated random passphrase, never a GitHub or email password. Basic authentication requires HTTPS. Add team emails to the secret map and assign roles in Settings. For revocation remove both entries.
4. Test on a separate staging Worker before deploying the production routes in wrangler.jsonc. Check that / is unchanged and test /studio/ with a sample. If necessary remove only the two Studio routes to roll back.
5. Run npm test with Node 22 or later. API documentation is in public/studio/contracts.txt. The tests use temporary in-memory credentials and storage.
