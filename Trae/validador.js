document.addEventListener('DOMContentLoaded', () => {
    const csvFileInput = document.getElementById('csvFileInput');
    const validTableBody = document.querySelector('#validTable tbody');
    const invalidTableBody = document.querySelector('#invalidTable tbody');
    const downloadValidBtn = document.getElementById('downloadValid');
    const downloadInvalidBtn = document.getElementById('downloadInvalid');

    let validData = [];
    let invalidData = [];

    // Expresión regular mejorada:
    // 1. No permite espacios.
    // 2. Requiere al menos un punto en el dominio después de la arroba.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    csvFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            processCSV(content);
        };
        reader.readAsText(file);
    });

    function processCSV(text) {
        // Reiniciar datos
        validData = [];
        invalidData = [];
        validTableBody.innerHTML = '';
        invalidTableBody.innerHTML = '';

        const lines = text.split(/\r?\n/);
        if (lines.length === 0) return;

        // Asumimos que la primera línea es la cabecera: nombre,email
        const rows = lines.slice(1);

        rows.forEach(line => {
            if (line.trim() === '') return;

            // Dividir por coma, manejando posibles espacios
            const columns = line.split(',');
            if (columns.length < 2) return;

            const nombre = columns[0].trim();
            const email = columns[1].trim();

            const rowData = { nombre, email };

            if (emailRegex.test(email)) {
                validData.push(rowData);
                addTableRow(validTableBody, rowData);
            } else {
                invalidData.push(rowData);
                addTableRow(invalidTableBody, rowData);
            }
        });

        // Mostrar botones de descarga si hay datos
        downloadValidBtn.style.display = validData.length > 0 ? 'inline-block' : 'none';
        downloadInvalidBtn.style.display = invalidData.length > 0 ? 'inline-block' : 'none';
    }

    function addTableRow(tableBody, data) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(data.nombre)}</td>
            <td>${escapeHtml(data.email)}</td>
        `;
        tableBody.appendChild(tr);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function downloadCSV(data, filename) {
        if (data.length === 0) return;

        const csvContent = "nombre,email\n" + 
            data.map(row => `${row.nombre},${row.email}`).join("\n");
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    downloadValidBtn.addEventListener('click', () => {
        downloadCSV(validData, 'emails_validos.csv');
    });

    downloadInvalidBtn.addEventListener('click', () => {
        downloadCSV(invalidData, 'emails_invalidos.csv');
    });
});
