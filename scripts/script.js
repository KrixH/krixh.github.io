
(function () {
    'use strict';

    const ICONS = {
        gamepad: '<line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="15" x2="15.01" y1="13" y2="13"/><line x1="18" x2="18.01" y1="11" y2="11"/><rect width="20" height="12" x="2" y="6" rx="2"/>',
        clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
        box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" x2="12" y1="22.08" y2="12"/>',
        wand: '<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.21 1.21 0 0 0 1.72 0L21.64 5.36a1.21 1.21 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>',
        code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
        globe: '<circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
        mapPinMinus: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/><path d="M9 10h6"/>'
    };

    const PROJECTS = [
        {
            title: 'GameHUB',
            description: 'Interaktív játéklista modern, letisztult megjelenéssel.',
            icon: 'gamepad',
            tags: [{ label: 'Játék', type: 'gaming' },{ label: 'Kiemelt', type: 'featured' }],
            badge: [{ label: 'Frissült', type: 'updated' }],
            url: 'https://krixh.github.io/gamelist/'
        },
        {
            title: 'GTA Online Heti Frissítés Követő',
            description: 'A Grand Theft Auto Online csütörtöki bónuszainak és heti rotációjának pontos, élő visszaszámlálója a saját időzónádban.',
            icon: 'clock',
            tags: [{ label: 'Eszköz', type: 'tool' }],
            badge: [{ label: 'Eszköz', type: 'tool' }],
            url: 'https://krixh.github.io/gtaotracker/'
        },
        {
            title: 'DatapackHUB',
            description: 'Saját készítésű és válogatott Minecraft adatcsomagok gyűjteménye.',
            icon: 'box',
            tags: [{ label: 'Minecraft', type: 'minecraft' },{ label: 'Gyűjtemény', type: 'collection' }],
            badge: [{ label: 'Gyűjtemény', type: 'collection' }],
            url: 'https://krixh.github.io/datapacks/'
        },
        {
            title: 'SeeRPG LAB',
            description: 'Esetleg amik hiányoznak a SeeRPGtools weboldalról..',
            icon: 'https://krixh.github.io/seerpg-fishing/assets/logo.png',
            tags: [{ label: 'Eszköz', type: 'tool' },{ label: 'Új', type: 'new' }],
            badge: [{ label: 'Eszköz', type: 'tool' }],
            url: 'https://krixh.github.io/seerpg-fishing/',
        },
        {
            title: 'Mini Eszközök',
            description: 'Kisebb, mindennapi használatra szánt hasznos webes segédeszközök.',
            icon: 'wand',
            tags: [{ label: 'Eszköz', type: 'tool' },{ label: 'Fejlesztés alatt', type: 'soon' }],
            badge: [{ label: 'Hamarosan', type: 'soon' }],
            url: null,
            linkText: 'Előkészületben'
        }

    ];

    function buildProjectCard(project, index) {
        const article = document.createElement('article');
        article.className = 'project-card';
        article.dataset.index = String(index);

        const iconWrap = document.createElement('div');
        iconWrap.className = 'project-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        const fallbackSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[project.fallbackIcon] || ICONS.code}</svg>`;

        if (/^(https?:\/\/|\/|data:)/.test(project.icon || '')) {
            const img = document.createElement('img');
            img.src = project.icon;
            img.alt = '';
            img.loading = 'lazy';
            img.decoding = 'async';
            img.onerror = () => {
                iconWrap.innerHTML = fallbackSvg;
            };
            iconWrap.appendChild(img);
        } else {
            const svgPath = ICONS[project.icon] || ICONS.code;
            iconWrap.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${svgPath}</svg>`;
        }

        const content = document.createElement('div');
        content.className = 'project-content';

        const tagsWrap = document.createElement('div');
        tagsWrap.className = 'project-tags';
        (project.tags || []).forEach((tag) => {
            const span = document.createElement('span');
            span.className = tag.type ? `tag tag-${tag.type}` : 'tag';
            span.textContent = tag.label;
            tagsWrap.appendChild(span);
        });

        const heading = document.createElement('h2');
        heading.textContent = project.title;

        const desc = document.createElement('p');
        desc.textContent = project.description;

        const meta = document.createElement('div');
        meta.className = 'project-meta';

        (project.badge || []).forEach((badge) => {
            const badgeSpan = document.createElement('span');
            badgeSpan.className = badge.type ? `badge badge-${badge.type}` : 'badge';
            badgeSpan.textContent = badge.label;
            meta.appendChild(badgeSpan);
        });

        if (project.url) {
            const link = document.createElement('a');
            link.href = project.url;
            link.className = 'project-link';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = project.linkText || 'Megnézem →';
            meta.appendChild(link);
        } else {
            const disabledLink = document.createElement('span');
            disabledLink.className = 'project-link disabled';
            disabledLink.setAttribute('aria-disabled', 'true');
            disabledLink.textContent = project.linkText || 'Előkészületben';
            meta.appendChild(disabledLink);
        }

        content.append(tagsWrap, heading, desc, meta);
        article.append(iconWrap, content);
        return article;
    }

    function renderProjects(grid) {
        if (!grid) return [];
        const fragment = document.createDocumentFragment();
        const cards = PROJECTS.map((project, idx) => {
            const card = buildProjectCard(project, idx);
            fragment.appendChild(card);
            return card;
        });
        grid.replaceChildren(fragment);
        return cards;
    }

    function init() {
        const btn = document.getElementById('toggleProjects');
        const section = document.getElementById('projects');
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        function syncUrlHash(isOpen) {
            if (!window.history || !window.history.replaceState) return;
            if (isOpen) {
                if (window.location.hash !== '#projects') {
                    window.history.replaceState(null, '', '#projects');
                }
            } else if (window.location.hash === '#projects') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            }
        }

        if (btn && section) {
            const grid = section.querySelector('.projects-grid');
            const cards = renderProjects(grid);
            let isAnimating = false;

            const openProjects = ({ instant = false, updateHash = true } = {}) => {
                if (isAnimating && !instant) return;
                section.hidden = false;
                btn.setAttribute('aria-expanded', 'true');
                if (updateHash) syncUrlHash(true);

                if (reducedMotion.matches || instant || cards.length === 0) {
                    section.classList.add('visible');
                    cards.forEach((c) => c.classList.add('show'));
                    if (instant) {
                        requestAnimationFrame(() => {
                            section.scrollIntoView({ behavior: 'auto', block: 'nearest' });
                        });
                    }
                    return;
                }

                isAnimating = true;
                requestAnimationFrame(() => {
                    section.classList.add('visible');
                    cards.forEach((card, idx) => {
                        setTimeout(() => {
                            card.classList.add('show');
                            if (idx === cards.length - 1) isAnimating = false;
                        }, idx * 80);
                    });
                    setTimeout(() => {
                        section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }, 180);
                });
            };

            const closeProjects = ({ updateHash = true } = {}) => {
                if (isAnimating) return;
                btn.setAttribute('aria-expanded', 'false');
                if (updateHash) syncUrlHash(false);

                if (reducedMotion.matches) {
                    cards.forEach((c) => c.classList.remove('show'));
                    section.classList.remove('visible');
                    section.hidden = true;
                    return;
                }

                isAnimating = true;
                cards.forEach((card) => card.classList.remove('show'));
                section.classList.remove('visible');
                setTimeout(() => {
                    section.hidden = true;
                    isAnimating = false;
                }, 320);
            };

            btn.addEventListener('click', () => {
                const expanded = btn.getAttribute('aria-expanded') === 'true';
                expanded ? closeProjects() : openProjects();
            });

            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
                    closeProjects();
                    btn.focus();
                }
            });

            if (window.location.hash === '#projects') {
                openProjects({ instant: true, updateHash: false });
            }

            window.addEventListener('hashchange', () => {
                const expanded = btn.getAttribute('aria-expanded') === 'true';
                if (window.location.hash === '#projects' && !expanded) {
                    openProjects({ updateHash: false });
                } else if (window.location.hash !== '#projects' && expanded) {
                    closeProjects({ updateHash: false });
                }
            });
        }

        const scrollTopBtn = document.getElementById('scrollTop');
        if (scrollTopBtn) {
            window.addEventListener('scroll', () => {
                scrollTopBtn.classList.toggle('visible', window.scrollY > 360);
            }, { passive: true });

            scrollTopBtn.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: reducedMotion.matches ? 'auto' : 'smooth'
                });
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();