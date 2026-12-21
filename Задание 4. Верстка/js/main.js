document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('menu-toggle');
    if (toggle) {
        document.querySelectorAll('.menu a').forEach((link) => {
            link.addEventListener('click', () => {
                toggle.checked = false;
            });
        });
    }

    const targets = document.querySelectorAll('.line, .footer');
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
            return;
        }
        el.classList.add('reveal');
        observer.observe(el);
    });
});
