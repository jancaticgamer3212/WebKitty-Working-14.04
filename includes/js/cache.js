// Handling cache
// Caching is now handled by cache.html + iframe_cache.js for firmware based caching
// This way we dont cache just everything for everyone. faster caching.
//
// The main page must also notice a newer AppCache manifest and adopt it BEFORE
// the exploit runs. Otherwise the PS4 keeps executing the old cached jailbreak
// until the user manually opens cache.html.

(function () {
    var appCache = window.applicationCache;
    if (!appCache || devMode) return;
    if (typeof isPS4Console !== 'function' || !isPS4Console()) return;

    var CACHE_TEXT = 'Caching the new update first...';
    var reloaded = false;
    var savedText = null;
    window.__WK_CACHE_UPDATING = false;

    function setUpdating(on) {
        window.__WK_CACHE_UPDATING = !!on;
        try {
            var el = document.getElementById('click-to-start-text');
            if (!el) return;
            if (on) {
                if (savedText === null) savedText = el.textContent;
                el.textContent = CACHE_TEXT;
            } else if (savedText !== null) {
                if (el.textContent === CACHE_TEXT) el.textContent = savedText;
                savedText = null;
            }
        } catch (e) {}
    }

    function adoptUpdate() {
        if (reloaded) return;
        reloaded = true;
        setUpdating(true);
        try { appCache.swapCache(); } catch (e) {}
        var appTitle = (typeof projectName !== 'undefined') ? projectName : "WebKitty";
        document.title = appTitle;
        window.location.reload();
    }

    appCache.addEventListener('checking', function () { setUpdating(true); }, false);
    appCache.addEventListener('downloading', function () { setUpdating(true); }, false);
    appCache.addEventListener('updateready', adoptUpdate, false);
    appCache.addEventListener('noupdate', function () { setUpdating(false); }, false);
    appCache.addEventListener('cached', function () { setUpdating(false); }, false);
    appCache.addEventListener('error', function () { setUpdating(false); }, false);

    // A page served from an old AppCache still runs this script. Force a
    // manifest check on every PS4 load so a newer build is downloaded and
    // swapped in before the exploit can run.
    if (appCache.status === appCache.UPDATEREADY) {
        adoptUpdate();
    } else if (appCache.status === appCache.IDLE) {
        setUpdating(true);
        try { appCache.update(); } catch (e) { setUpdating(false); }
        // Safety valve: never hold jailbreak forever if the browser never
        // answers the update check. While a real download is running the
        // status is CHECKING/DOWNLOADING, so this leaves it alone.
        setTimeout(function () {
            if (!window.__WK_CACHE_UPDATING) return;
            var s = appCache.status;
            if (s !== appCache.CHECKING && s !== appCache.DOWNLOADING && s !== appCache.UPDATEREADY) {
                setUpdating(false);
            }
        }, 10000);
    } else if (appCache.status === appCache.CHECKING || appCache.status === appCache.DOWNLOADING) {
        setUpdating(true);
    }
})();

window.addEventListener('load', function () {
    var ps4User = (typeof isPS4Console === 'function') ? isPS4Console() : false;

    // FIX: the offline AppCache build is a LAN-hosting feature.  On a public
    // host (GitHub Pages & friends) the console is online anyway, and a
    // virgin AppCache origin would detour EVERY visit through cache.html --
    // a ~21 MB iframe download that can stall or error -- before the
    // jailbreak could ever run.  Only local-server origins keep the redirect.
    var isLocalServer = /^(127\.|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/
        .test(window.location.hostname);

    // check for applicationCache only on PS4 + local servers
    if (ps4User && !devMode && isLocalServer
            && (!window.applicationCache || window.applicationCache.status === window.applicationCache.UNCACHED)) {
        // Not cached! Redirecting...
        window.location.href = testModeUrl('./cache.html');
    }
});

// Used if terminating cache process early
function terminateCache() {
    if (window.applicationCache) {
        // Status 2 is 'checking', Status 3 is 'downloading'
        if (window.applicationCache.status === 3 || window.applicationCache.status === 2) {
            console.log("Terminating cache process to save memory...");
            try { window.applicationCache.abort(); } catch (e) {}
            var appTitle = (typeof projectName !== 'undefined') ? projectName : "WebKitty";
            document.title = appTitle;
            window.applicationCache.oncached = null;
            window.applicationCache.onupdateready = null;
            window.__WK_CACHE_UPDATING = false;
        }
    }
}
