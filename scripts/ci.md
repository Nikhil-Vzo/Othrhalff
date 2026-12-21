# Test and release

The GitHub Actions workflow runs for pull requests, pushes to main, and manual dispatches. The verification job uses read-only repository permissions, placeholder public configuration and a disposable PostgreSQL 17 service. It does not need a Supabase project, keys, or production data. No workflow step applies SQL to an external database.

## Local checks

Use Node 26.15.1 and the root workspace lockfile. Run these commands at the repository root.

```sh
npm ci
npm run check:types
npm run test:client
npm run test:api
node --test scripts/check-staging.test.mjs
npm run test:feed
npm run test:swipes
npm run build --workspace client
```

The swipe suite needs a disposable loopback database with the roles and environment variables in [the swipe test guide](swipe_outcomes.md). The signup suite uses in-memory PGlite. Run the production build in a clean checkout with placeholder values from the workflow to avoid loading local credentials. The prebuild step regenerates the sitemap.

## Staging release

1. Configure the **staging** GitHub environment for main only, with required reviewers. Make **App and database checks** a required check for merging to main.
2. Use separate Vercel and Render staging services connected to the **staging** branch of this repository. Configure both to deploy branch changes, with client and server root directories respectively. The release workflow uses a fast-forward push. It will not overwrite divergent staging commits. Give the release job permission to update only that branch through repository rules.
3. Use a separate staging Supabase project with synthetic data. Prepare its schema as described in the swipe guide before deploying the new API. Check the service worker and Vercel API rewrite targets before enabling staging. Enable the Vercel system environment variables so the release endpoint sees the commit SHA.
4. Set GitHub environment variables `STAGING_WEB_ORIGIN` and `STAGING_API_ORIGIN` to the stable HTTPS origins ending in .vercel.app and .onrender.com, without paths or trailing slashes. Both health endpoints must be reachable without credentials. Set `STAGING_ENABLED=true` only after confirming the services are isolated.
5. In **Actions → Test and release → Run workflow**, choose main and check the staging option. The job reruns checks, rejects a stale main revision, promotes that SHA and waits for both /release.json and /api/health to report the same healthy revision.

A smoke-test failure leaves the branch at the promoted SHA. Inspect the two provider deployments. To restore a previous version, revert the application change through a reviewed PR and promote the resulting main commit. Database migrations are separate. Existing provider auto-deploys from main are independent of this workflow and must be configured separately if production needs a release gate.
