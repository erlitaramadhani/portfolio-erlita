/* =============================================
   PORTFOLIO — script.js
   ============================================= */

// ---------- Navbar: scroll shadow ----------
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});


// ---------- Burger / Mobile Menu ----------
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');

burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
});

// Tutup mobile menu saat klik link
document.querySelectorAll('.mob-link').forEach(link => {
    link.addEventListener('click', () => {
        burger.classList.remove('open');
        mobileMenu.classList.remove('open');
    });
});


// ---------- Smooth scroll untuk semua anchor ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const navH = navbar.offsetHeight;
            const top = target.getBoundingClientRect().top + window.scrollY - navH;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});


// ---------- Active nav link saat scroll ----------
const sections = document.querySelectorAll('section[id], footer[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const onScroll = () => {
    let current = '';
    sections.forEach(sec => {
        const top = sec.getBoundingClientRect().top;
        if (top <= 100) current = sec.getAttribute('id');
    });

    navAnchors.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === `#${current}`) {
            a.style.color = 'var(--blue-accent)';
        }
    });
};

window.addEventListener('scroll', onScroll);


// ---------- Reveal on scroll (IntersectionObserver) ----------
const revealEls = document.querySelectorAll(
    '.about-grid, .timeline-item, .project-card, .footer-cta, .footer-links'
);

revealEls.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

revealEls.forEach(el => observer.observe(el));


// ---------- Staggered reveal untuk timeline items ----------
const timelineItems = document.querySelectorAll('.timeline-item');
timelineItems.forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.1}s`;
});

const projectCards = document.querySelectorAll('.project-card');
projectCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.08}s`;
});


// ---------- Tahun copyright otomatis ----------
const yr = document.querySelector('.footer-bottom p');
if (yr) {
    yr.textContent = yr.textContent.replace('2025', new Date().getFullYear());
}