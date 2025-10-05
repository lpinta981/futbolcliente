// ============================================================
// CUSTOM ALERTS - Sistema de Notificaciones Personalizado
// ============================================================

class CustomAlert {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Crear contenedor de alertas si no existe
        if (!document.getElementById('custom-alerts-container')) {
            this.container = document.createElement('div');
            this.container.id = 'custom-alerts-container';
            this.container.className = 'custom-alerts-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.getElementById('custom-alerts-container');
        }
    }

    show(message, type = 'info', duration = 4000) {
        const alertEl = document.createElement('div');
        alertEl.className = `custom-alert custom-alert-${type}`;
        
        // Iconos según el tipo
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        const icon = icons[type] || icons.info;

        alertEl.innerHTML = `
            <div class="custom-alert-content">
                <i class="fas ${icon} custom-alert-icon"></i>
                <span class="custom-alert-message">${message}</span>
                <button class="custom-alert-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        this.container.appendChild(alertEl);

        // Animación de entrada
        setTimeout(() => alertEl.classList.add('show'), 10);

        // Auto-cerrar
        if (duration > 0) {
            setTimeout(() => {
                alertEl.classList.remove('show');
                setTimeout(() => alertEl.remove(), 300);
            }, duration);
        }

        return alertEl;
    }

    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }

    error(message, duration = 5000) {
        return this.show(message, 'error', duration);
    }

    warning(message, duration = 4000) {
        return this.show(message, 'warning', duration);
    }

    info(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }

    confirm(message, onConfirm, onCancel = null) {
        const modal = document.createElement('div');
        modal.className = 'custom-confirm-modal';
        
        modal.innerHTML = `
            <div class="custom-confirm-overlay"></div>
            <div class="custom-confirm-content">
                <div class="custom-confirm-icon">
                    <i class="fas fa-question-circle"></i>
                </div>
                <div class="custom-confirm-message">${message}</div>
                <div class="custom-confirm-buttons">
                    <button class="custom-confirm-btn custom-confirm-cancel">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button class="custom-confirm-btn custom-confirm-yes">
                        <i class="fas fa-check"></i> Confirmar
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);

        const close = () => {
            modal.classList.remove('show');
            setTimeout(() => modal.remove(), 300);
        };

        modal.querySelector('.custom-confirm-yes').addEventListener('click', () => {
            close();
            if (onConfirm) onConfirm();
        });

        modal.querySelector('.custom-confirm-cancel').addEventListener('click', () => {
            close();
            if (onCancel) onCancel();
        });

        modal.querySelector('.custom-confirm-overlay').addEventListener('click', () => {
            close();
            if (onCancel) onCancel();
        });

        return modal;
    }
}

// Instancia global
const customAlert = new CustomAlert();

// Exportar para uso global
window.customAlert = customAlert;
