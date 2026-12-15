/* ===========================================================
   TANYSA BOBECHKO — PORTFOLIO INTERACTIONS
   =========================================================== */
(() => {
    'use strict';

    const EMAIL = 'tanysa9bobech@gmail.com';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

    /* ---------- Footer year ---------- */
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Scroll reveal (with stagger) ---------- */
    const revealEls = $$('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('in');
                io.unobserve(el);
                // clear the stagger delay afterwards so hover/tilt stays snappy
                setTimeout(() => { el.style.transitionDelay = '0s'; }, 1400);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach((el) => io.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('in'));
    }

    /* ---------- Nav: scrolled state, progress bar, active link ---------- */
    const nav = $('#nav');
    const progress = $('.progress');
    let ticking = false;

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        nav.classList.toggle('scrolled', y > 20);
        if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });
    onScroll();

    const links = $$('.nav-links a');
    const sections = links
        .map((a) => $(a.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window) {
        const spy = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`));
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach((s) => spy.observe(s));
    }

    /* ---------- Mobile menu ---------- */
    const toggle = $('.nav-toggle');
    const menu = $('#nav-links');
    const setMenu = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        menu.classList.toggle('open', open);
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

    /* ---------- Cursor glow + background parallax ---------- */
    if (finePointer && !reduceMotion) {
        const glow = $('.cursor-glow');
        const blobs = $$('.blob');
        const depths = [18, -26, 22, -16];
        let mx = window.innerWidth / 2, my = window.innerHeight / 2;
        let gx = mx, gy = my;

        window.addEventListener('pointermove', (e) => {
            mx = e.clientX;
            my = e.clientY;
            glow.classList.add('on');
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('on'));

        const loop = () => {
            gx += (mx - gx) * 0.12;
            gy += (my - gy) * 0.12;
            glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;

            const nx = mx / window.innerWidth - 0.5;
            const ny = my / window.innerHeight - 0.5;
            blobs.forEach((b, i) => {
                b.style.translate = `${nx * depths[i]}px ${ny * depths[i]}px`;
            });
            requestAnimationFrame(loop);
        };
        loop();
    }

    /* ---------- 3D tilt + glare on cards ---------- */
    if (finePointer && !reduceMotion) {
        $$('.tilt').forEach((el) => {
            const max = parseFloat(el.dataset.tiltMax || '6');

            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width;
                const py = (e.clientY - r.top) / r.height;
                const rx = (0.5 - py) * max * 2;
                const ry = (px - 0.5) * max * 2;
                el.style.setProperty('--mx', `${px * 100}%`);
                el.style.setProperty('--my', `${py * 100}%`);
                el.style.transform =
                    `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
            });

            el.addEventListener('pointerleave', () => {
                el.style.transform = '';
            });
        });
    }

    /* ---------- Magnetic buttons ---------- */
    if (finePointer && !reduceMotion) {
        $$('.magnetic').forEach((el) => {
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
            });
            el.addEventListener('pointerleave', () => {
                el.style.transform = '';
            });
        });
    }

    /* ---------- Contact form -> opens the visitor's email app ---------- */
    const form = $('#contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = form.elements.name.value.trim();
            const message = form.elements.message.value.trim();
            const subject = encodeURIComponent(`Portfolio message from ${name}`);
            const body = encodeURIComponent(`${message}\n\n— ${name}`);
            window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
        });
    }
})();