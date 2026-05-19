document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('csvFileInput');
    const validTableBody = document.querySelector('#validTable tbody');
    const invalidTableBody = document.querySelector('#invalidTable tbody');
    const validCount = document.getElementById('validCount');
    const invalidCount = document.getElementById('invalidCount');
    const downloadValidBtn = document.getElementById('downloadValidBtn');
    const downloadInvalidBtn = document.getElementById('downloadInvalidBtn');

    let validData = [];
    let invalidData = [];

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Reset UI before reading
        validTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">Procesando...</td></tr>';
        invalidTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">Procesando...</td></tr>';

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = event.target.result;
            processCSV(content);
        };
        reader.readAsText(file);
        
        // Reset the input value so the same file can be selected again if needed
        e.target.value = '';
    });

    function processCSV(csvText) {
        validData = [];
        invalidData = [];
        validTableBody.innerHTML = '';
        invalidTableBody.innerHTML = '';

        const lines = csvText.split(/\r?\n/).filter(line => line.trim() !== '');
        
        if (lines.length === 0) {
            showEmptyState();
            return;
        }

        const header = parseCSVLine(lines[0]);
        
        let nombreIdx = -1;
        let emailIdx = -1;
        
        header.forEach((col, index) => {
            const cleanCol = col.trim().toLowerCase();
            if (cleanCol === 'nombre') nombreIdx = index;
            if (cleanCol === 'email') emailIdx = index;
        });

        // Default to first two columns if specific headers are not found
        if (nombreIdx === -1 && emailIdx === -1 && header.length >= 2) {
            nombreIdx = 0;
            emailIdx = 1;
        }

        validData.push(['nombre', 'email']);
        invalidData.push(['nombre', 'email']);

        // Only process data rows if we found the columns
        if (nombreIdx !== -1 && emailIdx !== -1) {
            for (let i = 1; i < lines.length; i++) {
                const row = parseCSVLine(lines[i]);
                if (row.length < 2) continue;

                // Ensure we don't go out of bounds
                const nombre = row[nombreIdx] ? row[nombreIdx].trim() : '';
                const email = row[emailIdx] ? row[emailIdx].trim() : '';

                // Add to appropriate array and DOM table
                if (emailRegex.test(email)) {
                    validData.push([nombre, email]);
                    appendRow(validTableBody, nombre, email);
                } else {
                    invalidData.push([nombre, email]);
                    appendRow(invalidTableBody, nombre, email);
                }
            }
        } else {
            alert('No se encontraron las columnas "nombre" y "email" en el archivo CSV.');
        }

        updateUI();
    }

    function parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current);
        return result;
    }

    function appendRow(tbody, nombre, email) {
        const tr = document.createElement('tr');
        const tdNombre = document.createElement('td');
        const tdEmail = document.createElement('td');
        
        tdNombre.textContent = nombre;
        tdEmail.textContent = email;
        
        tr.appendChild(tdNombre);
        tr.appendChild(tdEmail);
        tbody.appendChild(tr);
    }

    function showEmptyState() {
        validTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">No hay datos todavía</td></tr>';
        invalidTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">No hay datos todavía</td></tr>';
        validCount.textContent = '0';
        invalidCount.textContent = '0';
        downloadValidBtn.disabled = true;
        downloadInvalidBtn.disabled = true;
    }

    function updateUI() {
        const validCountNum = validData.length > 1 ? validData.length - 1 : 0;
        const invalidCountNum = invalidData.length > 1 ? invalidData.length - 1 : 0;

        validCount.textContent = validCountNum;
        invalidCount.textContent = invalidCountNum;

        if (validCountNum === 0) {
            validTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">No se encontraron emails válidos</td></tr>';
        }
        if (invalidCountNum === 0) {
            invalidTableBody.innerHTML = '<tr><td colspan="2" class="empty-state">No se encontraron emails inválidos</td></tr>';
        }

        downloadValidBtn.disabled = validCountNum === 0;
        downloadInvalidBtn.disabled = invalidCountNum === 0;
    }

    function downloadCSV(dataArray, filename) {
        const csvContent = dataArray.map(row => {
            return row.map(field => {
                const stringField = String(field);
                if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
                    return `"${stringField.replace(/"/g, '""')}"`;
                }
                return stringField;
            }).join(',');
        }).join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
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
