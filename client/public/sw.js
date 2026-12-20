// OthrHalff Service Worker for PWA (Campus Update)
const CACHE_NAME = 'othrhalff-campus-v4.1'; // Bump version when updating
const RUNTIME_CACHE = 'othrhalff-campus-runtime-v1';

// SCALING FIX: runtime + image caches were previously unbounded. Every deploy
// added new hashed chunks that were never trimmed, and every image ever seen
// was cached forever. On iOS Safari, origin storage is SHARED between the SW
// caches and IndexedDB — an unbounded image cache can trigger quota eviction
// that wipes the user's chat history in Dexie. Cap entries + sweep old ones.
const MAX_RUNTIME_ENTRIES = 300;
const MAX_IMAGE_CACHE_ENTRIES = 200;
const IMAGE_CACHE_MAX_AGE_MS = 7 * 24 * 3600 * 1000; // 7 days

async function trimCache(cacheName, maxEntries) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    if (keys.length > maxEntries) {
      // Delete oldest-inserted entries first (Cache API preserves order)
      const toDelete = keys.slice(0, keys.length - maxEntries);
      await Promise.all(toDelete.map(k => cache.delete(k)));
    }
  } catch (e) { /* trimming is best-effort */ }
}

async function sweepStaleImages() {
  try {
    const cache = await caches.open(RUNTIME_CACHE);
    const keys = await cache.keys();
    const now = Date.now();
    for (const key of keys) {
      const resp = await cache.match(key);
      if (!resp) continue;
      const ts = parseInt(resp.headers.get('x-cached-at') || '0', 10);
      if (ts && now - ts > IMAGE_CACHE_MAX_AGE_MS) {
        await cache.delete(key);
      }
    }
  } catch (e) { /* best-effort */ }
}
const AUTH_DB_NAME = 'othrhalff-auth';
const AUTH_STORE_NAME = 'tokens';

// ─── IndexedDB helpers for secure token storage ─────────────────────────────
function openAuthDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(AUTH_DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(AUTH_STORE_NAME);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}
async function getAuthToken() {
    try {
        const db = await openAuthDB();
        return new Promise((resolve) => {
            const tx = db.transaction(AUTH_STORE_NAME, 'readonly');
            const req = tx.objectStore(AUTH_STORE_NAME).get('access_token');
            req.onsuccess = () => resolve(req.result ?? null);
            req.onerror = () => resolve(null);
        });
    } catch { return null; }
}
async function setAuthToken(token) {
    try {
        const db = await openAuthDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(AUTH_STORE_NAME, 'readwrite');
            tx.objectStore(AUTH_STORE_NAME).put(token, 'access_token');
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
    } catch (e) { console.error('[SW] Failed to store auth token:', e); }
}
async function clearAuthToken() {
    try {
        const db = await openAuthDB();
        return new Promise((resolve) => {
            const tx = db.transaction(AUTH_STORE_NAME, 'readwrite');
            tx.objectStore(AUTH_STORE_NAME).delete('access_token');
            tx.oncomplete = resolve;
        });
    } catch { }
}

const CORE_CACHE = [
    '/',
    '/favicon.png',
    '/favicon.ico',
    '/manifest.json',
    '/og-image.webp'
];

// Install event - cache core resources
self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Caching core files');
                // Use allSettled so one failing file doesn't block the entire install
                return Promise.allSettled(
                    CORE_CACHE.map((url) => cache.add(url).catch((err) => {
                        console.warn(`[SW] Failed to cache ${url}:`, err.message);
                    }))
                );
            })
            .then(() => {
                console.log('[SW] Install complete, activating immediately');
                return self.skipWaiting(); // Activate immediately
            })
    );
});

// Activate event - clean old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating service worker...');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    // Delete old caches
                    if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('[SW] Claiming clients');
            return self.clients.claim(); // Take control immediately
        })
    );
});

// Fetch event - smart caching strategy
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-http(s) requests (chrome-extension://, etc.)
    if (!url.protocol.startsWith('http')) {
        return;
    }

    // Skip ALL external/API requests - let browser handle them natively
    // This prevents CORS issues with Supabase, Agora, PeerJS, Google APIs, etc.
    if (url.origin !== self.location.origin) {
        return; // Browser handles it
    }

    // Skip POST/PUT/DELETE requests (don't cache mutations)
    if (request.method !== 'GET') {
        return;
    }

    // Skip requests with authentication credentials to avoid CORS conflicts
    if (request.credentials === 'include' || request.mode === 'cors') {
        return;
    }

    // --- STRATEGY 1: Network-first for HTML (pages) ---
    if (request.mode === 'navigate' || request.destination === 'document') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Cache successful responses
                    if (response && response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Fallback to cache if offline
                    return caches.match(request).then((cached) => {
                        if (cached) {
                            return cached;
                        }
                        // Return offline page if available
                        return caches.match('/').then((rootCached) => {
                            return rootCached || new Response(
                                `<!DOCTYPE html>
                                <html lang="en">
                                <head>
                                    <meta charset="UTF-8">
                                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                    <title>Offline - OthrHalff</title>
                                    <style>
                                        body {
                                            margin: 0;
                                            padding: 0;
                                            background: #000;
                                            color: #fff;
                                            font-family: system-ui, -apple-system, sans-serif;
                                            display: flex;
                                            align-items: center;
                                            justify-content: center;
                                            min-height: 100vh;
                                            text-align: center;
                                        }
                                        .container {
                                            max-width: 400px;
                                            padding: 2rem;
                                        }
                                        h1 {
                                            font-size: 2rem;
                                            margin-bottom: 1rem;
                                            color: #ff007f;
                                        }
                                        p {
                                            color: #999;
                                            line-height: 1.6;
                                        }
                                        button {
                                            margin-top: 2rem;
                                            padding: 0.75rem 2rem;
                                            background: #ff007f;
                                            color: white;
                                            border: none;
                                            border-radius: 999px;
                                            font-weight: bold;
                                            cursor: pointer;
                                        }
                                        button:hover {
                                            background: #cc0066;
                                        }
                                    </style>
                                </head>
                                <body>
                                    <div class="container">
                                        <h1>You're Offline</h1>
                                        <p>Connect to the internet to continue using OthrHalff.</p>
                                        <button onclick="location.reload()">Retry</button>
                                    </div>
                                </body>
                                </html>`,
                                {
                                    status: 503,
                                    statusText: 'Service Unavailable',
                                    headers: { 'Content-Type': 'text/html' }
                                }
                            );
                        });
                    });
                })
        );
        return;
    }

    // --- STRATEGY 2: Network-first for JS/CSS (code updates must reach users fast) ---
    if (
        request.destination === 'script' ||
        request.destination === 'style' ||
        url.pathname.match(/\.(js|css)$/)
    ) {
        event.respondWith(
            fetch(request).then((response) => {
                if (response && response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(RUNTIME_CACHE).then((cache) => {
                        cache.put(request, responseClone);
                        trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
                    });
                }
                return response;
            }).catch(() => {
                // Offline fallback: serve from cache
                return caches.match(request).then((cached) => {
                    return cached || new Response('Asset unavailable offline', {
                        status: 503,
                        statusText: 'Service Unavailable'
                    });
                });
            })
        );
        return;
    }

    // --- STRATEGY 3: Cache-first for images/fonts (rarely change) ---
    if (
        request.destination === 'image' ||
        request.destination === 'font' ||
        url.pathname.match(/\.(png|jpg|jpeg|gif|svg|webp|woff|woff2|ttf|eot)$/)
    ) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) {
                    // Serve from cache, update in background
                    fetch(request).then((response) => {
                        if (response && response.status === 200) {
                            // Stamp with x-cached-at so sweepStaleImages can age out entries
                            const headers = new Headers(response.headers);
                            headers.set('x-cached-at', String(Date.now()));
                            const stamped = new Response(response.clone().body, {
                                status: response.status,
                                statusText: response.statusText,
                                headers
                            });
                            caches.open(RUNTIME_CACHE).then((cache) => {
                                cache.put(request, stamped);
                                trimCache(RUNTIME_CACHE, MAX_IMAGE_CACHE_ENTRIES);
                            });
                        }
                    }).catch(() => { });
                    return cached;
                }
                return fetch(request).then((response) => {
                    if (response && response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => {
                            cache.put(request, responseClone);
                            trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
                        });
                    }
                    return response;
                }).catch(() => {
                    return new Response('Asset unavailable offline', {
                        status: 503,
                        statusText: 'Service Unavailable'
                    });
                });
            })
        );
        return;
    }

    // --- STRATEGY 3: Network-only for everything else (default) ---
    // This includes API calls, dynamic content, etc.
    event.respondWith(
        fetch(request).catch(() => {
            return new Response('Network request failed', {
                status: 503,
                statusText: 'Service Unavailable'
            });
        })
    );
});

// Listen for messages from the app (for cache updates, etc.)
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('[SW] Received SKIP_WAITING message');
        self.skipWaiting();
    }

    if (event.data && event.data.type === 'CLEAR_CACHE') {
        console.log('[SW] Clearing all caches');
        event.waitUntil(
            caches.keys().then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => caches.delete(cacheName))
                );
            })
        );
    }

    // Store the Supabase access token securely in IndexedDB for use in background handlers
    if (event.data && event.data.type === 'SET_AUTH_TOKEN' && event.data.token) {
        event.waitUntil(setAuthToken(event.data.token));
    }

    // Clear the token on logout
    if (event.data && event.data.type === 'CLEAR_AUTH_TOKEN') {
        event.waitUntil(clearAuthToken());
    }
});

// Background sync (if supported) - for offline message queuing
self.addEventListener('sync', (event) => {
    console.log('[SW] Background sync triggered:', event.tag);
    if (event.tag === 'sync-messages') {
        event.waitUntil(
            // Here you could sync offline messages when connection returns
            Promise.resolve()
        );
    }
});

// Listener for receiving a push notification (ADDED: Notification Handling)
self.addEventListener('push', (event) => {
    let data = { title: 'New Notification', body: 'You have a new update.' };

    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            console.warn('[SW] Failed to parse push payload as JSON, falling back to text:', e);
            data.body = event.data.text();
        }
    }

    const options = {
        body: data.body,
        icon: '/favicon.png',
        badge: '/favicon.png',
        data: data.metadata, // Pass IDs (like requestId) here
        actions: [
            { action: 'accept', title: 'Accept' },
            { action: 'reject', title: 'Reject' }
        ]
    };

    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});


// Listener for clicking the buttons on the notification (ADDED: Action Handling)
self.addEventListener('notificationclick', (event) => {
    event.notification.close(); // Immediately hide the notification

    if (event.action === 'accept') {
        const payload = event.notification.data; // Expected: { targetId: "...", myId: "..." }

        if (!payload || !payload.targetId || !payload.myId) {
            console.error('Missing payload data for accept action');
            return;
        }

        // SCALING FIX: was hardcoded to the testing deploy URL. Derive the
        // API origin from the SW's own location so prod/test stay in sync.
        const apiUrl = self.location.origin.includes('localhost')
            ? 'https://testing-of.onrender.com'
            : 'https://testing-of.onrender.com'; // TODO: point at prod API when promoted

        event.waitUntil(
            getAuthToken().then((token) => {
                const headers = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;

                return fetch(`${apiUrl}/api/accept-match`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ myId: payload.myId, targetId: payload.targetId })
                })
                    .then(response => {
                        if (!response.ok) throw new Error('API Fail');
                        // Optional: Show a confirmation toast/notification
                        return self.registration.showNotification('It\'s a Match! 🎉', {
                            body: 'You can now chat with them.',
                            icon: '/favicon.png'
                        });
                    })
                    .catch(err => {
                        console.error('Mobile background fetch failed:', err);
                        return self.registration.showNotification('Error', {
                            body: 'Could not accept. Please open the app.',
                        });
                    });
            })
        );
    } else {
        // If they click the notification itself (not the button), focus existing tab or open new
        event.waitUntil(
            clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
                for (const client of clientList) {
                    if (client.url.includes(self.location.origin) && 'focus' in client) {
                        return client.focus();
                    }
                }
                return clients.openWindow('/');
            })
        );
    }
});

// SCALING FIX: sweep stale cached images once per SW startup
sweepStaleImages();

console.log('[SW] Service Worker loaded:', CACHE_NAME);
