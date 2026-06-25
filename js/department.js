// ===========================
// Floating Particles
// ===========================
function createParticles() {
    const container = document.getElementById('particles');
    const colors = ['#6C63FF', '#FF6584', '#FFD166', '#6C63FF'];
    const count = 30;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        const size = Math.random() * 6 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = color;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${Math.random() * 15 + 10}s`;
        particle.style.animationDelay = `${Math.random() * 10}s`;
        container.appendChild(particle);
    }
}

// ===========================
// Scroll Reveal Animation
// ===========================
function initScrollReveal() {
    const cards = document.querySelectorAll('.dept-card');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const card = entry.target;
                const cardIndex = Array.from(cards).indexOf(card);
                setTimeout(() => {
                    card.classList.add('visible');
                }, cardIndex * 80);
                observer.unobserve(card);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    cards.forEach(card => observer.observe(card));
}

// ===========================
// Mobile Navigation
// ===========================
function initMobileNav() {
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobileNav');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileNav.classList.toggle('open');
    });

    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileNav.classList.remove('open');
        });
    });
}

// ===========================
// ===========================
// Left Sidebar
// ===========================
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('sidebarToggle');
    const links = document.querySelectorAll('.sidebar-link');

    // Toggle sidebar
    toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        document.body.classList.toggle('sidebar-collapsed');

        // On tablets, use .open instead
        if (window.innerWidth <= 1024 && window.innerWidth > 768) {
            sidebar.classList.toggle('open');
        }
    });

    // Sidebar link click — scroll to card & highlight
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetDept = link.getAttribute('data-target');
            const targetCard = document.querySelector(`.dept-card[data-dept="${targetDept}"]`);

            if (targetCard) {
                // Scroll to card with an offset to avoid header
                const headerOffset = 100;
                const elementPosition = targetCard.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Highlight the card
                targetCard.classList.remove('highlight');
                void targetCard.offsetWidth; // Trigger reflow
                targetCard.classList.add('highlight');

                // Remove highlight after animation
                setTimeout(() => targetCard.classList.remove('highlight'), 1200);

                // Set active state on sidebar link
                links.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });
}

// ===========================
// Smooth scroll for nav links
// ===========================
function initSmoothScroll() {
    document.querySelectorAll('.nav-link[href^="#"], .mobile-nav-link[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===========================
// Header scroll effect
// ===========================
function initHeaderScroll() {
    const header = document.querySelector('.header');

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        if (currentScroll > 100) {
            header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.boxShadow = 'none';
        }
    });
}

// ===========================
// Card tilt effect on mouse move
// ===========================
function initCardTilt() {
    const cards = document.querySelectorAll('.dept-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 25;
            const rotateY = (centerX - x) / 25;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.01)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ===========================
// Know More button ripple
// ===========================
function initButtonEffects() {
    document.querySelectorAll('.know-more-btn').forEach(btn => {
        btn.addEventListener('click', function (e) {
            const href = this.getAttribute('href');

            // Ripple effect
            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                background: rgba(255,255,255,0.3);
                border-radius: 50%;
                width: 100px;
                height: 100px;
                left: ${e.offsetX - 50}px;
                top: ${e.offsetY - 50}px;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);

            // If it's a real link, let the browser navigate
            if (href && href !== '#') {
                return;
            }

            // Otherwise prevent default and show toast
            e.preventDefault();
            const card = this.closest('.dept-card');
            const deptName = card.querySelector('.card-title').textContent;
            showNotification(`Exploring ${deptName}...`);
        });
    });

    // Add ripple keyframes
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to { transform: scale(4); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// ===========================
// Toast Notification
// ===========================
function showNotification(message) {
    const existing = document.querySelector('.toast-notification');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.style.cssText = `
        position: fixed;
        bottom: 32px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: linear-gradient(135deg, #6C63FF, #FF6584);
        color: white;
        padding: 14px 28px;
        border-radius: 100px;
        font-family: 'Outfit', sans-serif;
        font-weight: 600;
        font-size: 0.9rem;
        z-index: 9999;
        opacity: 0;
        transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        box-shadow: 0 8px 32px rgba(108, 99, 255, 0.4);
        white-space: nowrap;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 400);
    }, 2500);
}

// ===========================
// Footer Reveal - sync margin with footer height
// ===========================
function initFooterReveal() {
    const footer = document.querySelector('.footer');
    if (!footer) return;

    function syncFooterHeight() {
        const footerHeight = footer.offsetHeight;
        document.documentElement.style.setProperty('--footer-height', footerHeight + 'px');
    }

    syncFooterHeight();
    window.addEventListener('resize', syncFooterHeight);
}

// ===========================
// Initialize Everything
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    initScrollReveal();
    initMobileNav();
    initSidebar();
    initSmoothScroll();
    initHeaderScroll();
    initCardTilt();
    initButtonEffects();
    initFooterReveal();
});
