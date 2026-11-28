(function () {
    'use strict';

    const START_YEAR = 2021;
    const TIMEZONE = 'Europe/Budapest';
    const VERSION_CACHE_KEY = 'thehub_version';

    const SEASONS = {
        default: {
            metaColor: '#06080a',
            greeting: '✦ Irányítóközpont ✦'
        },
        valentine: {
            metaColor: '#0e0609',
            greeting: '✦ Boldog Valentin-napot ✦'
        },
        march15: {
            metaColor: '#060d09',
            greeting: '✦ 1848. március 15. — Nemzeti Ünnep ✦'
        },
        august20: {
            metaColor: '#070912',
            greeting: '✦ Augusztus 20. — Államalapítás Ünnepe ✦'
        },
        october23: {
            metaColor: '#0c0709',
            greeting: '✦ 1956. október 23. — Nemzeti Ünnep ✦'
        },
        halloween: {
            metaColor: '#0c070f',
            greeting: '✦ Kellemes Halloweent ✦'
        },
        christmas: {
            metaColor: '#060d09',
            greeting: '✦ Boldog Karácsonyt ✦'
        },
        newyear: {
            metaColor: '#08080e',
            greeting: '✦ Boldog Új Évet ✦'
        }
    };

    function getBudapestDateParts(date = new Date()) {
        try {
            const parts = new Intl.DateTimeFormat('en-US', {
                timeZone: TIMEZONE,
                month: 'numeric',
                day: 'numeric'
            }).formatToParts(date);

            const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
            const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
            return { month, day };
        } catch (_) {
            return { month: date.getMonth() + 1, day: date.getDate() };
        }
    }

    function detectSeason(date = new Date()) {
        const { month, day } = getBudapestDateParts(date);
        const md = month * 100 + day;

        if (md >= 210 && md <= 216) return 'valentine';   // Feb 10 – Feb 16
        if (md >= 314 && md <= 316) return 'march15';     // Mar 14 – Mar 16
        if (md >= 819 && md <= 821) return 'august20';    // Aug 19 – Aug 21
        if (md >= 1022 && md <= 1024) return 'october23'; // Oct 22 – Oct 24
        if (md >= 1025 && md <= 1101) return 'halloween'; // Oct 25 – Nov 1
        if (md >= 1201 && md <= 1226) return 'christmas'; // Dec 1 – Dec 26
        if (md >= 1227 || md <= 106) return 'newyear';    // Dec 27 – Jan 6
        return 'default';
    }

    function updateMetaThemeColor(season) {
        const color = (SEASONS[season] || SEASONS.default).metaColor;
        ['meta[name="theme-color"]', 'meta[name="msapplication-navbutton-color"]'].forEach((selector) => {
            let meta = document.querySelector(selector);
            if (!meta) {
                meta = document.createElement('meta');
                meta.setAttribute('name', selector.includes('theme-color') ? 'theme-color' : 'msapplication-navbutton-color');
                document.head.appendChild(meta);
            }
            meta.setAttribute('content', color);
        });
    }

    function updateGreeting(season) {
        const config = SEASONS[season] || SEASONS.default;
        document.querySelectorAll('.badge-greeting, [data-seasonal-greeting]').forEach((el) => {
            el.textContent = config.greeting;
        });
    }

    function updateCopyrightYear() {
        const currentYear = new Date().getFullYear();
        const yearText = START_YEAR === currentYear
            ? String(START_YEAR)
            : `${START_YEAR}–${currentYear}`;

        document.querySelectorAll('#year-range, [data-year-range]').forEach((el) => {
            el.textContent = yearText;
        });
    }

    function renderVersionBadges(versionText) {
        if (!versionText) return;
        document.querySelectorAll('.version-badge').forEach((el) => {
            const prefix = el.dataset.versionPrefix || '';
            el.textContent = `${prefix}${versionText}`;
        });
    }

    function syncVersionFromIndex() {
        const isErrorPage = document.body && document.body.classList.contains('error-page');

        if (!isErrorPage) {
            const badge = document.querySelector('.version-badge');
            const versionText = badge ? badge.textContent.trim() : '';
            if (versionText) {
                try {
                    localStorage.setItem(VERSION_CACHE_KEY, versionText);
                } catch (_) {}
            }
            return;
        }

        try {
            const cached = localStorage.getItem(VERSION_CACHE_KEY);
            if (cached) renderVersionBadges(cached);
        } catch (_) {}

        const cssLink = document.querySelector('link[href*="css/error.css"], link[href*="css/style.css"]');
        const indexUrl = cssLink
            ? new URL('../index.html', cssLink.href).href
            : '/index.html';

        fetch(indexUrl, { cache: 'no-cache' })
            .then((res) => (res.ok ? res.text() : null))
            .then((html) => {
                if (!html) return;
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const indexBadge = doc.querySelector('.version-badge');
                const latestVersion = indexBadge ? indexBadge.textContent.trim() : '';
                if (latestVersion) {
                    renderVersionBadges(latestVersion);
                    try {
                        localStorage.setItem(VERSION_CACHE_KEY, latestVersion);
                    } catch (_) {}
                }
            })
            .catch(() => {});
    }

    function applySeason(season) {
        const validSeason = Object.hasOwn(SEASONS, season) ? season : 'default';
        document.documentElement.dataset.season = validSeason;
        if (document.body) {
            document.body.dataset.season = validSeason;
        }
        updateMetaThemeColor(validSeason);
        updateGreeting(validSeason);
        window.dispatchEvent(new CustomEvent('seasonchange', { detail: { season: validSeason } }));
    }

    const initialSeason = detectSeason();
    document.documentElement.dataset.season = initialSeason;

    function init() {
        updateCopyrightYear();
        syncVersionFromIndex();
        applySeason(detectSeason());

        if (document.body && typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver((mutations) => {
                for (const mutation of mutations) {
                    if (mutation.type === 'attributes' && mutation.attributeName === 'data-season') {
                        const manualSeason = document.body.dataset.season || 'default';
                        const valid = Object.hasOwn(SEASONS, manualSeason) ? manualSeason : 'default';
                        document.documentElement.dataset.season = valid;
                        updateMetaThemeColor(valid);
                        updateGreeting(valid);
                        window.dispatchEvent(new CustomEvent('seasonchange', { detail: { season: valid } }));
                    }
                }
            });
            observer.observe(document.body, { attributes: true, attributeFilter: ['data-season'] });
        }

        setInterval(() => {
            const currentSeason = detectSeason();
            if (document.body && document.body.dataset.season !== currentSeason) {
                applySeason(currentSeason);
            }
        }, 60_000);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();