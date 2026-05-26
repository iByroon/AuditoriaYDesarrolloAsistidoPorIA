const inputArchivo = document.getElementById("archivo-csv");
const mensajeEstado = document.getElementById("mensaje-estado");
const seccionResultados = document.getElementById("resultados");
const contadorValidos = document.getElementById("contador-validos");
const contadorInvalidos = document.getElementById("contador-invalidos");
const tablaValidos = document.querySelector("#tabla-validos tbody");
const tablaInvalidos = document.querySelector("#tabla-invalidos tbody");
const btnDescargarValidos = document.getElementById("btn-descargar-validos");
const btnDescargarInvalidos = document.getElementById("btn-descargar-invalidos");

let sociosValidos = [];
let sociosInvalidos = [];

function validarDisponibilidadValidator() {
  if (
    typeof window.validator === "undefined" ||
    typeof window.validator.isEmail !== "function"
  ) {
    throw new Error(
      "No se pudo cargar validator.js desde la CDN. Revisa conexión o vuelve a cargar la página."
    );
  }
}

function esEmailValido(email) {
  const valor = String(email).trim();
  if (!valor) return false;
  return window.validator.isEmail(valor);
}

function parsearLineaCSV(linea) {
  const campos = [];
  let actual = "";
  let entreComillas = false;

  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];

    if (c === '"') {
      if (entreComillas && linea[i + 1] === '"') {
        actual += '"';
        i++;
      } else {
        entreComillas = !entreComillas;
      }
    } else if (c === "," && !entreComillas) {
      campos.push(actual.trim());
      actual = "";
    } else {
      actual += c;
    }
  }

  campos.push(actual.trim());
  return campos;
}

function parsearCSV(texto) {
  const lineas = texto
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lineas.length === 0) {
    throw new Error("El archivo CSV está vacío.");
  }

  const cabecera = parsearLineaCSV(lineas[0]).map((c) => c.toLowerCase());
  const indiceNombre = cabecera.indexOf("nombre");
  const indiceEmail = cabecera.indexOf("email");

  if (indiceNombre === -1 || indiceEmail === -1) {
    throw new Error('El CSV debe incluir las columnas "nombre" y "email".');
  }

  const socios = [];

  for (let i = 1; i < lineas.length; i++) {
    const columnas = parsearLineaCSV(lineas[i]);

    if (columnas.length < Math.max(indiceNombre, indiceEmail) + 1) {
      continue;
    }

    const nombre = columnas[indiceNombre];
    const email = columnas[indiceEmail];

    if (!nombre && !email) {
      continue;
    }

    socios.push({ nombre, email });
  }

  return socios;
}

function validarSocios(socios) {
  const validos = [];
  const invalidos = [];

  for (const socio of socios) {
    if (esEmailValido(socio.email)) {
      validos.push(socio);
    } else {
      invalidos.push(socio);
    }
  }

  return { validos, invalidos };
}

function crearFilaTabla(socio) {
  const fila = document.createElement("tr");
  const celdaNombre = document.createElement("td");
  const celdaEmail = document.createElement("td");

  celdaNombre.textContent = socio.nombre;
  celdaEmail.textContent = socio.email;
  fila.appendChild(celdaNombre);
  fila.appendChild(celdaEmail);

  return fila;
}

function renderizarTabla(tbody, socios, mensajeVacio) {
  tbody.innerHTML = "";

  if (socios.length === 0) {
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 2;
    celda.className = "vacio";
    celda.textContent = mensajeVacio;
    fila.appendChild(celda);
    tbody.appendChild(fila);
    return;
  }

  for (const socio of socios) {
    tbody.appendChild(crearFilaTabla(socio));
  }
}

function actualizarVista(validos, invalidos) {
  sociosValidos = validos;
  sociosInvalidos = invalidos;

  contadorValidos.textContent = `${validos.length} válido${validos.length !== 1 ? "s" : ""}`;
  contadorInvalidos.textContent = `${invalidos.length} inválido${invalidos.length !== 1 ? "s" : ""}`;

  renderizarTabla(tablaValidos, validos, "No hay emails válidos.");
  renderizarTabla(tablaInvalidos, invalidos, "No hay emails inválidos.");

  btnDescargarValidos.disabled = validos.length === 0;
  btnDescargarInvalidos.disabled = invalidos.length === 0;

  seccionResultados.hidden = false;
}

function sociosACSV(socios) {
  const filas = ['nombre,email'];

  for (const socio of socios) {
    const nombre = escaparCampoCSV(socio.nombre);
    const email = escaparCampoCSV(socio.email);
    filas.push(`${nombre},${email}`);
  }

  return filas.join("\n");
}

function escaparCampoCSV(valor) {
  const texto = String(valor ?? "");
  if (/[",\n\r]/.test(texto)) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

function descargarCSV(contenido, nombreArchivo) {
  const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");

  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.style.display = "none";
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

function mostrarMensaje(texto, tipo) {
  mensajeEstado.textContent = texto;
  mensajeEstado.className = `mensaje-estado${tipo ? ` ${tipo}` : ""}`;
}

function procesarArchivo(archivo) {
  if (!archivo) {
    return;
  }

  const lector = new FileReader();

  lector.onload = (evento) => {
    try {
      validarDisponibilidadValidator();
      const socios = parsearCSV(evento.target.result);
      const { validos, invalidos } = validarSocios(socios);

      actualizarVista(validos, invalidos);
      mostrarMensaje(
        `Procesadas ${socios.length} fila${socios.length !== 1 ? "s" : ""} de ${archivo.name}.`,
        "ok"
      );
    } catch (error) {
      seccionResultados.hidden = true;
      sociosValidos = [];
      sociosInvalidos = [];
      mostrarMensaje(error.message, "error");
    }
  };

  lector.onerror = () => {
    mostrarMensaje("No se pudo leer el archivo.", "error");
  };

  lector.readAsText(archivo, "UTF-8");
}

inputArchivo.addEventListener("change", (evento) => {
  const archivo = evento.target.files[0];
  procesarArchivo(archivo);
});

btnDescargarValidos.addEventListener("click", () => {
  descargarCSV(sociosACSV(sociosValidos), "emails_validos.csv");
});

btnDescargarInvalidos.addEventListener("click", () => {
  descargarCSV(sociosACSV(sociosInvalidos), "emails_invalidos.csv");
});
