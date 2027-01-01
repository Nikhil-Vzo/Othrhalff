# Swipe outcomes

The prevention migration is independent of the optional history repair. It performs no historical data repair.

## What changes

- A single trigger handles direct app swipes and server Accept requests. It serializes writes per unordered pair using a transaction-scoped advisory lock. It requires READ COMMITTED and the existing unique keys on swipes(liker_id, target_id) and matches(user_a, user_b).
- A new one-sided like creates at most one pending unread like alert. Pass creates no alert. Retrying a like does not create another alert or reopen a previously removed match.
- A reciprocal like creates a sorted match and two match alerts in the same transaction. The first like remains available for the client to dismiss. Existing matches in either direction are preserved.
- The server endpoint uses a service-only RPC to check the incoming like and return a confirmed chat ID. Missing or withdrawn likes and blocked pairs fail closed. Ignore still dismisses the notification without changing the swipe.
- The feed writes swipes directly. The notification inbox sends Accept through the authenticated `POST /api/accept-match` route, which calls the service-only RPC. An existing match opens its chat without replaying a swipe. Ignore dismisses the request without sending a pass. Check the service worker API origin before testing background Accept.

## Local verification

Use a disposable local PostgreSQL 17 cluster with a dedicated qa administrator, a non-default port and NOLOGIN roles anon, authenticated and service_role. The fixture simulates JWT claims and table shapes. It does not replicate production RLS, PostgREST, push delivery or external sign-in. The test creates and removes its own database on loopback and never uses the project's database URL.

With pg 8.23.1 available to Node, set SWIPE_TEST_PORT and SWIPE_TEST_PASSWORD for that local cluster. Run from the repository root with Node 26.

```sh
node --test scripts/swipe_outcomes.test.cjs
node --experimental-test-module-mocks --test server/accept-match.test.mjs
```

The HTTP test uses a real local Express listener with simulated authentication and RPC responses.

## Future rollout

1. Verify in a staging copy first. Check trigger names and definitions, grants, service-role claims, blocked pairs, existing chat resolution, and RLS with two separate test users. Confirm service_role can execute the RPC and authenticated and anon cannot.
2. Apply swipe_outcomes.sql as one transaction before releasing the updated Express route. It briefly locks swipe writes and fails if the lock cannot be obtained within three seconds. Confirm there is one enabled swipe_outcome trigger and PostgREST recognizes accept_swipe_match.
3. Exercise like, ignore, accept, retry, simultaneous likes and blocked users. Verify the app opens the same chat from both sides. Monitor failures and counts of new reversed pairs. Direct database writers outside the trigger must also use canonical pair order.
4. For rollback, restore the previous Express route first. Then apply swipe_outcomes.rollback.sql if necessary. It relies on the three old functions remaining present and restores their previous duplication behavior.

## Historical data

Review reversed pairs, self-matches and mutual likes without chats separately. Check both messages and call_sessions before any merge. Preserve links and read states, and check blocks and prior removals before considering a backfill. A global unique index on unordered pairs needs historical deduplication first.

## Local historical merge rehearsal

The separate one-time merge_duplicate_matches.sql runs after swipe_outcomes.sql. The local test uses synthetic students and the audited counts. It does not copy production conversations or replay live calls.

Before a future authorized release, confirm that only messages and call_sessions reference matches, verify the participant-only SELECT policy, take a restorable backup and stage the client alias handling with NEXT_PUBLIC_MATCH_ALIASES=true once the alias column exists. Release the prevention trigger before the historical merge. Do not run the old trigger rollback after the unordered unique index is installed. That rollback only restores the old swipe handlers and cannot undo a history merge.

The survivor is the thread with the most recent message, then most recent call, then earliest match date and stable ID. It keeps the earlier start date. Both sides retain their own sender IDs, visibility settings, timestamps and read flags. Per-device hidden messages and clear cutoffs remain local. The retired ID is a lookup key under the existing match policy. The private receipt records original match metadata and moved call IDs. No messages or call credentials are copied to the receipt.

Use a quiet window because the migration locks writes. An unfinished call, conflicting reveal settings, unexpected participants or a history mismatch should stop the transaction for review. Verify both old and new links in staging, including an offline send. After commit compare the unordered pair set and full message and call histories against the backup. Keep self-matches and unmatched mutual likes out of this repair.
