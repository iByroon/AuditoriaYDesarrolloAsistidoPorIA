// Variables globales
let validEmails = [];
let invalidEmails = [];

// Expresión regular mejorada para validar emails
// - No permite espacios
// - Requiere @
// - Requiere al menos un punto en el dominio después del @
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Event listener para el input de archivo
document.getElementById('csvFile').addEventListener('change', handleFileUpload);

// Event listeners para los botones de descarga
document.getElementById('downloadValid').addEventListener('click', () => downloadCSV(validEmails, 'emails_validos.csv'));
document.getElementById('downloadInvalid').addEventListener('click', () => downloadCSV(invalidEmails, 'emails_invalidos.csv'));

function handleFileUpload(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }
    
    if (file.name !== 'socios.csv') {
        alert('Por favor, selecciona un archivo llamado "socios.csv"');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const content = e.target.result;
        processCSV(content);
    };
    
    reader.readAsText(file);
}

function processCSV(content) {
    // Reset arrays
    validEmails = [];
    invalidEmails = [];
    
    // Dividir por líneas
    const lines = content.split('\n');
    
    // Procesar cada línea
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        
        if (!line) {
            continue;
        }
        
        // Dividir por comas
        const columns = line.split(',');
        
        if (columns.length < 2) {
            continue;
        }
        
        const nombre = columns[0].trim();
        const email = columns[1].trim();
        
        // Validar email
        if (emailRegex.test(email)) {
            validEmails.push({ nombre, email });
        } else {
            invalidEmails.push({ nombre, email });
        }
    }
    
    // Mostrar resultados
    displayResults();
}

function displayResults() {
    const resultsSection = document.getElementById('resultsSection');
    const validBody = document.getElementById('validBody');
    const invalidBody = document.getElementById('invalidBody');
    
    // Limpiar tablas
    validBody.innerHTML = '';
    invalidBody.innerHTML = '';
    
    // Llenar tabla de emails válidos
    validEmails.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(item.nombre)}</td>
            <td>${escapeHtml(item.email)}</td>
        `;
        validBody.appendChild(row);
    });
    
    // Llenar tabla de emails inválidos
    invalidEmails.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(item.nombre)}</td>
            <td>${escapeHtml(item.email)}</td>
        `;
        invalidBody.appendChild(row);
    });
    
    // Mostrar sección de resultados
    resultsSection.style.display = 'grid';
}

function downloadCSV(data, filename) {
    if (data.length === 0) {
        alert('No hay datos para descargar');
        return;
    }
    
    // Crear contenido CSV
    let csvContent = 'nombre,email\n';
    
    data.forEach(item => {
        csvContent += `"${item.nombre}","${item.email}"\n`;
    });
    
    // Crear blob y descargar
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
