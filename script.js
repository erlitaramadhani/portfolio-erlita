/* =============================================
   PORTFOLIO — script.js  (Enhanced v2)
   Modul:
   1. initParticles()    — canvas particles di hero
   2. initNavbar()       — scroll class + burger
   3. initScrollReveal() — IntersectionObserver
   4. initCursorGlow()   — cursor glow (desktop)
   5. initActiveNav()    — highlight nav aktif
   6. initSmoothScroll() — anchor offset navbar
   ============================================= */

(function () {
    'use strict';

    /* ────────────────────────────────────────────
       1. PARTICLE CANVAS
          Titik-titik kecil bergerak + garis tipis
          di atas hero background
       ──────────────────────────────────────────── */
    function initParticles() {
        const canvas = document.getElementById('hero-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let pts = [];
        let raf;

        /* Resize canvas agar pas dengan elemen hero */
        function resize() {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
        }

        resize();
        window.addEventListener('resize', () => { resize(); build(); });

        /* Buat partikel: jumlah disesuaikan lebar layar */
        function build() {
            const n = Math.min(65, Math.floor(canvas.width / 18));
            pts = Array.from({ length: n }, () => ({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.42,
                vy: (Math.random() - 0.5) * 0.42,
                r: Math.random() * 1.6 + 0.5,
                a: Math.random() * 0.45 + 0.12,   /* opacity titik */
            }));
        }

        build();

        /* Loop utama */
        function loop() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            /* Gerakkan partikel, pantulkan di tepi */
            pts.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
            });

            /* Garis antar partikel yang berdekatan */
            const MAX = 125;
            for (let i = 0; i < pts.length; i++) {
                for (let j = i + 1; j < pts.length; j++) {
                    const dx = pts[i].x - pts[j].x;
                    const dy = pts[i].y - pts[j].y;
                    const d = Math.sqrt(dx * dx + dy * dy);
                    if (d < MAX) {
                        ctx.beginPath();
                        ctx.moveTo(pts[i].x, pts[i].y);
                        ctx.lineTo(pts[j].x, pts[j].y);
                        ctx.strokeStyle = `rgba(147,197,253,${(1 - d / MAX) * 0.16})`;
                        ctx.lineWidth = 0.75;
                        ctx.stroke();
                    }
                }
            }

            /* Gambar titik */
            pts.forEach(p => {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(147,197,253,${p.a})`;
                ctx.fill();
            });

            raf = requestAnimationFrame(loop);
        }

        loop();
    }

    /* ────────────────────────────────────────────
       2. NAVBAR — class "scrolled" + burger
       ──────────────────────────────────────────── */
    function initNavbar() {
        const navbar = document.querySelector('.navbar');
        const burger = document.querySelector('.burger');
        const mobileMenu = document.querySelector('.mobile-menu');
        if (!navbar) return;

        /* Tambah/hapus class "scrolled" berdasarkan posisi scroll */
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 30);
        }, { passive: true });

        /* Burger toggle */
        if (burger && mobileMenu) {
            burger.addEventListener('click', () => {
                const open = burger.classList.toggle('open');
                mobileMenu.classList.toggle('open', open);
                burger.setAttribute('aria-expanded', open);
            });

            /* Tutup menu bila link diklik */
            mobileMenu.querySelectorAll('.mob-link').forEach(l => {
                l.addEventListener('click', () => {
                    burger.classList.remove('open');
                    mobileMenu.classList.remove('open');
                    burger.setAttribute('aria-expanded', false);
                });
            });
        }
    }

    /* ────────────────────────────────────────────
       3. SCROLL REVEAL — IntersectionObserver
          Mendukung .reveal, .reveal-left, .reveal-right
          + stagger otomatis pada project-grid & timeline
       ──────────────────────────────────────────── */
    function initScrollReveal() {
        const els = document.querySelectorAll(
            '.reveal, .reveal-left, .reveal-right'
        );
        if (!els.length) return;

        /* Auto-stagger: delay bertahap untuk children dalam grid */
        const grids = document.querySelectorAll(
            '.projects-grid, .timeline, .about-skills'
        );
        grids.forEach(parent => {
            parent.querySelectorAll(
                '.project-card, .timeline-item, .skill-group'
            ).forEach((el, i) => {
                if (!el.style.transitionDelay) {
                    el.style.transitionDelay = `${i * 0.1}s`;
                }
            });
        });

        const io = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    io.unobserve(e.target); /* sekali saja, hemat resource */
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -44px 0px' });

        els.forEach(el => io.observe(el));
    }

    /* ────────────────────────────────────────────
       4. CURSOR GLOW — lingkaran blur ikut mouse
          Hanya aktif bila pointer presisi (bukan touch)
       ──────────────────────────────────────────── */
    function initCursorGlow() {
        if (!window.matchMedia('(pointer: fine)').matches) return;

        const glow = document.createElement('div');
        glow.className = 'cursor-glow';
        document.body.appendChild(glow);

        let mx = 0, my = 0, gx = 0, gy = 0, visible = false;

        document.addEventListener('mousemove', e => {
            mx = e.clientX;
            my = e.clientY;
            if (!visible) { glow.style.opacity = '1'; visible = true; }
        });

        document.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
            visible = false;
        });

        /* Lerp (linear interpolation) untuk smooth lag */
        (function tick() {
            gx += (mx - gx) * 0.08;
            gy += (my - gy) * 0.08;
            glow.style.left = gx + 'px';
            glow.style.top = gy + 'px';
            requestAnimationFrame(tick);
        })();
    }

    /* ────────────────────────────────────────────
       5. ACTIVE NAV — highlight link sesuai section
       ──────────────────────────────────────────── */
    function initActiveNav() {
        const links = document.querySelectorAll('.nav-links a[href^="#"]');
        if (!links.length) return;

        /* Kumpulkan pasangan link ↔ section */
        const pairs = [];
        links.forEach(link => {
            const el = document.querySelector(link.getAttribute('href'));
            if (el) pairs.push({ link, el });
        });

        function update() {
            const y = window.scrollY + 120;
            let active = pairs[0];
            pairs.forEach(p => { if (p.el.offsetTop <= y) active = p; });
            links.forEach(l => l.classList.remove('active'));
            if (active) active.link.classList.add('active');
        }

        window.addEventListener('scroll', update, { passive: true });
        update(); /* jalankan sekali saat load */
    }

    /* ────────────────────────────────────────────
       6. SMOOTH SCROLL — offset tinggi navbar
       ──────────────────────────────────────────── */
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', e => {
                const target = document.querySelector(a.getAttribute('href'));
                if (!target) return;
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 80,   /* 80 = tinggi navbar */
                    behavior: 'smooth',
                });
            });
        });
    }

    /* ────────────────────────────────────────────
       INIT — jalankan setelah DOM siap
       ──────────────────────────────────────────── */
    function init() {
        initParticles();
        initNavbar();
        initScrollReveal();
        initCursorGlow();
        initActiveNav();
        initSmoothScroll();
    }

    document.readyState === 'loading'
        ? document.addEventListener('DOMContentLoaded', init)
        : init();

})();