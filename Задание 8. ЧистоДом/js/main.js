(function () {
    'use strict';

    var header = document.querySelector('.header');

    function onScroll() {
        if (!header) return;
        header.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var burger = document.querySelector('.burger');
    var nav = document.querySelector('.nav');

    function closeMenu() {
        if (!burger || !nav) return;
        burger.classList.remove('is-active');
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
    }

    if (burger && nav) {
        burger.addEventListener('click', function () {
            var opened = nav.classList.toggle('is-open');
            burger.classList.toggle('is-active', opened);
            burger.setAttribute('aria-expanded', opened ? 'true' : 'false');
            document.body.classList.toggle('menu-open', opened);
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMenu);
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 1080) closeMenu();
        });
    }

    document.querySelectorAll('.carousel').forEach(function (carousel) {
        var track = carousel.querySelector('.carousel__track');
        var slides = carousel.querySelectorAll('.carousel__slide');
        var dotsWrap = carousel.querySelector('.carousel__dots');
        var prevBtn = carousel.querySelector('.carousel__btn--prev');
        var nextBtn = carousel.querySelector('.carousel__btn--next');

        if (!track || slides.length < 2) return;

        var current = 0;
        var timer = null;
        var dots = [];

        if (dotsWrap) {
            slides.forEach(function (_, i) {
                var dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'carousel__dot';
                dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
                dot.addEventListener('click', function () {
                    goTo(i);
                    restart();
                });
                dotsWrap.appendChild(dot);
                dots.push(dot);
            });
        }

        function goTo(index) {
            current = (index + slides.length) % slides.length;
            track.style.transform = 'translateX(' + (-current * 100) + '%)';
            slides.forEach(function (slide, i) {
                slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
                slide.querySelectorAll('a, button').forEach(function (el) {
                    el.tabIndex = i === current ? 0 : -1;
                });
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle('is-active', i === current);
                dot.setAttribute('aria-current', i === current ? 'true' : 'false');
            });
        }

        function next() { goTo(current + 1); }
        function prev() { goTo(current - 1); }

        function start() {
            stop();
            timer = window.setInterval(next, 6000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        function restart() {
            stop();
            start();
        }

        if (nextBtn) nextBtn.addEventListener('click', function () { next(); restart(); });
        if (prevBtn) prevBtn.addEventListener('click', function () { prev(); restart(); });

        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        carousel.addEventListener('focusin', stop);
        carousel.addEventListener('focusout', start);

        var startX = 0;
        var startY = 0;
        var tracking = false;

        carousel.addEventListener('touchstart', function (event) {
            var t = event.touches[0];
            startX = t.clientX;
            startY = t.clientY;
            tracking = true;
            stop();
        }, { passive: true });

        carousel.addEventListener('touchend', function (event) {
            if (!tracking) return;
            tracking = false;
            var t = event.changedTouches[0];
            var dx = t.clientX - startX;
            var dy = t.clientY - startY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
                if (dx < 0) next(); else prev();
            }
            start();
        }, { passive: true });

        carousel.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft') { prev(); restart(); }
            if (event.key === 'ArrowRight') { next(); restart(); }
        });

        goTo(0);
        start();
    });

    var modal = document.querySelector('.js-modal');
    var lastFocused = null;

    function openModal(trigger) {
        if (!modal) return;
        lastFocused = trigger || document.activeElement;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        var firstField = modal.querySelector('input, select, textarea');
        if (firstField) window.setTimeout(function () { firstField.focus(); }, 120);
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    if (modal) {
        document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
            btn.addEventListener('click', function (event) {
                event.preventDefault();
                closeMenu();
                openModal(btn);
            });
        });

        modal.querySelectorAll('[data-modal-close]').forEach(function (btn) {
            btn.addEventListener('click', closeModal);
        });

        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
        });
    }

    function showError(field, message) {
        field.classList.add('is-invalid');
        var error = field.querySelector('.field__error');
        if (error) error.textContent = message;
    }

    function clearError(field) {
        field.classList.remove('is-invalid');
    }

    function validateForm(form) {
        var ok = true;
        var firstInvalid = null;

        form.querySelectorAll('.field').forEach(function (field) {
            var control = field.querySelector('input, select, textarea');
            if (!control) return;

            clearError(field);
            var value = control.value.trim();
            var message = '';

            if (control.hasAttribute('required') && !value) {
                message = 'Пожалуйста, заполните это поле.';
            } else if (control.type === 'tel') {
                var digits = value.replace(/\D/g, '');
                if (digits.length < 10 || digits.length > 11) {
                    message = 'Введите телефон в формате +7 (999) 123-45-67.';
                }
            } else if (control.type === 'email' && value) {
                if (!/^[^@\s]+@[^@\s]+\.[a-zA-Zа-яА-Я]{2,}$/.test(value)) {
                    message = 'Проверьте правильность адреса почты.';
                }
            }

            if (message) {
                ok = false;
                showError(field, message);
                if (!firstInvalid) firstInvalid = control;
            }
        });

        if (firstInvalid) firstInvalid.focus();
        return ok;
    }

    document.querySelectorAll('.js-form').forEach(function (form) {
        var success = form.querySelector('.form__success');

        form.querySelectorAll('.field input, .field select, .field textarea').forEach(function (control) {
            control.addEventListener('input', function () {
                var field = control.closest('.field');
                if (field && field.classList.contains('is-invalid')) clearError(field);
            });
        });

        function handleDemoSend(event) {
            event.preventDefault();
            if (!validateForm(form)) return;

            var submitBtn = form.querySelector('.js-form-send');
            if (submitBtn) {
                submitBtn.disabled = true;
                var initialText = submitBtn.textContent;
                submitBtn.textContent = 'Отправляем…';

                window.setTimeout(function () {
                    submitBtn.disabled = false;
                    submitBtn.textContent = initialText;
                    form.reset();
                    if (success) {
                        success.textContent = 'Демо: форма прошла проверку. Данные не отправлены, заявка не создана.';
                        success.classList.add('is-visible');
                        success.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    }
                    if (form.classList.contains('js-modal-form')) {
                        window.setTimeout(closeModal, 2600);
                    }
                }, 600);
            }
        }

        form.querySelector('.js-form-send').addEventListener('click', handleDemoSend);
        form.addEventListener('submit', handleDemoSend);
        form.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
                handleDemoSend(event);
            }
        });
    });

    document.querySelectorAll('.js-form').forEach(function (form) {
        var success = form.querySelector('.form__success');
        if (!success) return;
        form.addEventListener('input', function () {
            success.classList.remove('is-visible');
        });
    });
})();
