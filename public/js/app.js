/**
 * GED ENOF - Frontend JavaScript
 * Handles UI interactions: confirmations, form validation, dynamic behavior.
 */

document.addEventListener('DOMContentLoaded', function () {

    // Auto-hide alerts after 5 seconds
    document.querySelectorAll('.alert').forEach(function (alert) {
        setTimeout(function () {
            alert.style.transition = 'opacity 0.3s';
            alert.style.opacity = '0';
            setTimeout(function () { alert.remove(); }, 300);
        }, 5000);
    });

    // File input: show filename preview
    document.querySelectorAll('input[type="file"]').forEach(function (input) {
        input.addEventListener('change', function () {
            if (this.files.length > 0) {
                var file = this.files[0];
                var sizeMo = (file.size / 1048576).toFixed(2);
                var info = document.createElement('small');
                info.textContent = file.name + ' (' + sizeMo + ' Mo)';
                info.style.color = '#27ae60';

                var existing = this.parentElement.querySelector('.file-info');
                if (existing) existing.remove();

                info.className = 'file-info';
                this.parentElement.appendChild(info);
            }
        });
    });

    // Search form: auto-submit on filter change
    document.querySelectorAll('.search-filters select').forEach(function (select) {
        select.addEventListener('change', function () {
            this.closest('form').submit();
        });
    });
});
