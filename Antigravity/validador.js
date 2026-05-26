document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileInput');
    const processBtn = document.getElementById('processBtn');
    
    const validTableBody = document.querySelector('#validTable tbody');
    const invalidTableBody = document.querySelector('#invalidTable tbody');
    
    const validCount = document.getElementById('validCount');
    const invalidCount = document.getElementById('invalidCount');
    
    const downloadValidBtn = document.getElementById('downloadValidBtn');
    const downloadInvalidBtn = document.getElementById('downloadInvalidBtn');

    let validRecords = [];
    let invalidRecords = [];

    // Expresión regular mejorada para validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    processBtn.addEventListener('click', () => {
        const file = fileInput.files[0];
        if (!file) {
            alert('Por favor, selecciona un archivo CSV primero.');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const content = e.target.result;
            processCSV(content);
        };
        reader.onerror = function() {
            alert('Error al leer el archivo.');
        };
        reader.readAsText(file);
    });

    function processCSV(csvContent) {
        // Reiniciar tablas y arrays
        validRecords = [];
        invalidRecords = [];
        validTableBody.innerHTML = '';
        invalidTableBody.innerHTML = '';
        
        // Asume que la primera línea puede ser cabecera, pero hay que procesar correctamente
        // Dividir por saltos de línea (manejar CRLF y LF)
        const lines = csvContent.split(/\r?\n/).filter(line => line.trim() !== '');
        
        if (lines.length === 0) return;

        // Comprobar si la primera fila es cabecera ("nombre" y "email")
        let startIndex = 0;
        const firstLine = lines[0].toLowerCase();
        if (firstLine.includes('nombre') && firstLine.includes('email')) {
            startIndex = 1; // Saltar cabecera
        }

        for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i];
            // Dividir por comas (o punto y coma) simple (asumiendo que no hay comas dentro de los valores)
            // Se puede hacer más complejo para soportar campos con comillas, pero para este caso basta con split
            const parts = line.split(/[;,]/);
            
            if (parts.length >= 2) {
                const nombre = parts[0].trim();
                const email = parts[1].trim();

                const isValid = emailRegex.test(email);

                const record = { nombre, email };

                if (isValid) {
                    validRecords.push(record);
                    addRowToTable(validTableBody, record);
                } else {
                    invalidRecords.push(record);
                    addRowToTable(invalidTableBody, record);
                }
            }
        }

        // Actualizar contadores
        validCount.textContent = validRecords.length;
        invalidCount.textContent = invalidRecords.length;

        // Habilitar botones de descarga si hay datos
        downloadValidBtn.disabled = validRecords.length === 0;
        downloadInvalidBtn.disabled = invalidRecords.length === 0;
    }

    function addRowToTable(tbody, record) {
        const tr = document.createElement('tr');
        const tdNombre = document.createElement('td');
        tdNombre.textContent = record.nombre;
        const tdEmail = document.createElement('td');
        tdEmail.textContent = record.email;
        
        tr.appendChild(tdNombre);
        tr.appendChild(tdEmail);
        tbody.appendChild(tr);
    }

    function downloadCSV(records, filename) {
        if (records.length === 0) return;
        
        let csvContent = "nombre,email\n";
        records.forEach(record => {
            // Escapar valores si es necesario (básico)
            const nombre = record.nombre.includes(',') ? `"${record.nombre}"` : record.nombre;
            const email = record.email.includes(',') ? `"${record.email}"` : record.email;
            csvContent += `${nombre},${email}\n`;
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    downloadValidBtn.addEventListener('click', () => {
        downloadCSV(validRecords, 'emails_validos.csv');
    });

    downloadInvalidBtn.addEventListener('click', () => {
        downloadCSV(invalidRecords, 'emails_invalidos.csv');
    });
});
