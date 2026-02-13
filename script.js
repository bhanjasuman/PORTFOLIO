/* ========================================================================
   PREMIUM PORTFOLIO - INTERACTIONS
   ======================================================================== */

/* --- Scroll Reveal Animation --- */
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -80px 0px"
};

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            // Stagger effect for multiple elements
            setTimeout(() => {
                entry.target.classList.add('revealed');
            }, index * 100);
            revealObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

// Add reveal animations to elements
const revealElements = document.querySelectorAll(`
    .section-header,
    .bento-card,
    .project-card,
    .hero-badge,
    .hero-title,
    .hero-subtitle,
    .hero-cta,
    .hero-visual
`);

revealElements.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
    el.style.transition = 'opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1), transform 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
    revealObserver.observe(el);
});

// Trigger hero elements immediately
setTimeout(() => {
    document.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-cta, .hero-visual').forEach((el, i) => {
        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, i * 150);
    });
}, 300);

// Class toggle for revealed state
document.querySelectorAll('.bento-card, .project-card, .section-header').forEach(el => {
    const originalTransition = el.style.transition;
    el.addEventListener('transitionend', () => {
        if (el.classList.contains('revealed')) {
            el.style.transition = originalTransition;
        }
    });
});

// Revealed class styles via JS
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .revealed {
            opacity: 1 !important;
            transform: translateY(0) !important;
        }
    </style>
`);

/* --- Smooth Scroll --- */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

/* --- Navbar Background on Scroll --- */
const navbar = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.background = 'rgba(5, 5, 5, 0.95)';
        navbar.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    } else {
        navbar.style.background = 'rgba(5, 5, 5, 0.8)';
        navbar.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
    }

    lastScroll = currentScroll;
});

/* --- Card Hover Glow Effect --- */
const glowCards = document.querySelectorAll('.bento-card, .project-card');

glowCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});

// Add glow effect CSS
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .bento-card::after,
        .project-card .project-content::after {
            content: '';
            position: absolute;
            top: var(--mouse-y, 50%);
            left: var(--mouse-x, 50%);
            transform: translate(-50%, -50%);
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%);
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s;
            z-index: 0;
        }
        
        .bento-card:hover::after,
        .project-card:hover .project-content::after {
            opacity: 1;
        }
    </style>
`);

/* --- Magnetic Buttons --- */
const magneticBtns = document.querySelectorAll('.btn');

magneticBtns.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
    });
});

/* --- Skills Marquee Pause on Hover --- */
const marquee = document.querySelector('.marquee-container');
if (marquee) {
    marquee.addEventListener('mouseenter', () => {
        marquee.style.animationPlayState = 'paused';
    });

    marquee.addEventListener('mouseleave', () => {
        marquee.style.animationPlayState = 'running';
    });
}

/* --- Parallax Effect for Glows --- */
document.addEventListener('mousemove', (e) => {
    const glows = document.querySelectorAll('.bg-glow');
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * 20;

    glows.forEach((glow, index) => {
        const speed = (index + 1) * 0.5;
        glow.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
});

/* --- Typing Effect for Code Card --- */
const codeLines = document.querySelectorAll('.code-line');
codeLines.forEach((line, index) => {
    line.style.opacity = '0';
    line.style.transform = 'translateX(-10px)';
    line.style.transition = `opacity 0.5s ease ${index * 0.15}s, transform 0.5s ease ${index * 0.15}s`;

    setTimeout(() => {
        line.style.opacity = '1';
        line.style.transform = 'translateX(0)';
    }, 800);
});

console.log('🚀 Portfolio loaded successfully!');