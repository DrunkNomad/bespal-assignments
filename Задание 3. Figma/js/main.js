document.addEventListener('DOMContentLoaded', () => {
    const targets = document.querySelectorAll(
        '.about__title, .about__col, .trainers__content, .team__card'
    );

    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    targets.forEach((el) => {
        el.classList.add('reveal');
        observer.observe(el);
    });
});
