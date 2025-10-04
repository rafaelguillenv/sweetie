// Espera a que todo el contenido del DOM esté cargado
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('crm-form');
    const submitButton = document.getElementById('submit-button');
    const confirmationOverlay = document.getElementById('confirmation-overlay');
    const closeCouponButton = document.getElementById('close-coupon');

    // PEGA AQUÍ LA URL DE TU APLICACIÓN WEB DE GOOGLE APPS SCRIPT
    const googleAppScriptURL = 'https://script.google.com/macros/s/AKfycby-8osCltzcOvvfdx-l4Ej6dzAhVEW-Rw4TAPbrYo-Fhh7Sk3E1dC6jjHquVVf6NnfY/exec';

    form.addEventListener('submit', function (e) {
        e.preventDefault(); // Evita que el formulario se envíe de la forma tradicional

        // Validación simple de campos
        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        if (nombre === '' || email === '') {
            alert('Por favor, completa los campos obligatorios.');
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = 'Enviando...';

        const formData = {
            nombre: nombre,
            email: email,
            telefono: document.getElementById('telefono').value.trim(),
            nacimiento: document.getElementById('nacimiento').value
        };

        // Enviar datos al script de Google
        fetch(googleAppScriptURL, {
            method: 'POST',
            mode: 'no-cors', // Importante para evitar errores de CORS con Apps Script
            cache: 'no-cache',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(() => {
            // El modo 'no-cors' no permite ver la respuesta, pero si no hay error de red, asumimos éxito.
            showCoupon(formData.nombre);
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Hubo un error al registrar tus datos. Por favor, inténtalo de nuevo.');
        })
        .finally(() => {
            submitButton.disabled = false;
            submitButton.textContent = '¡Quiero mi Frappe!';
            form.reset();
        });
    });

    function showCoupon(name) {
        // Personalizar el cupón
        document.getElementById('coupon-greeting').textContent = `¡Hola, ${name}!`;

        // Generar un código alfanumérico simple
        const alphanumericCode = 'SWT-' + Math.random().toString(36).substr(2, 6).toUpperCase();
        document.getElementById('alphanumeric-code').textContent = alphanumericCode;

        // Generar el código QR usando una API gratuita
        const qrCodeImg = document.getElementById('qr-code');
        const qrData = `CUPON-SWEETIE-${alphanumericCode}`; // Datos que contendrá el QR
        qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;

        // Mostrar el overlay del cupón
        confirmationOverlay.classList.remove('hidden');
    }

    // Funcionalidad para cerrar el cupón
    closeCouponButton.addEventListener('click', () => {
        confirmationOverlay.classList.add('hidden');
    });

    // Funcionalidad para descargar el cupón
    const downloadPngButton = document.getElementById('download-png');
    const downloadPdfButton = document.getElementById('download-pdf');
    const couponContainer = document.getElementById('coupon-container');

    downloadPngButton.addEventListener('click', () => {
        html2canvas(couponContainer).then(canvas => {
            const link = document.createElement('a');
            link.download = 'cupon-sweetie.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    });

    downloadPdfButton.addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        html2canvas(couponContainer).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save('cupon-sweetie.pdf');
        });
    });

});