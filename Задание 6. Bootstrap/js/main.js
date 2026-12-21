(function () {
    'use strict';

    function showAlert(container, text, type) {
        if (!container) return;
        container.innerHTML =
            '<div class="alert alert-' + type + ' alert-dismissible fade show" role="alert">' +
            text +
            '<button type="button" class="close" data-dismiss="alert" aria-label="Close">' +
            '<span aria-hidden="true">&times;</span></button></div>';
    }

    document.querySelectorAll('.js-demo-form').forEach(function (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            var result = form.parentElement.querySelector('.js-form-result') ||
                         form.nextElementSibling;
            if (result && result.classList.contains('js-form-result')) {
                showAlert(result, 'Форма прошла проверку и «отправлена».', 'success');
            } else {
                form.insertAdjacentHTML('beforebegin',
                    '<div class="js-form-result w-100 mb-2"></div>');
                showAlert(form.previousElementSibling, 'Форма прошла проверку и «отправлена».', 'success');
            }
            form.reset();
        });
    });

    var modalForm = document.querySelector('.js-modal-form');
    if (modalForm) {
        modalForm.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!modalForm.checkValidity()) {
                modalForm.reportValidity();
                return;
            }
            window.jQuery('#formModal').modal('hide');
            modalForm.reset();
            showAlert(document.querySelector('.js-modal-result'),
                'Данные из модального окна сохранены (демо).', 'success');
        });
    }
})();
