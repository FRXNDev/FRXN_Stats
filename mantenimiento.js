// Modo mantenimiento: se activa y desactiva con status.json en el repositorio de GitHub.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const PAGINA = 'data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html>
<meta charset="utf-8"><title>FRXN Stats</title>
<body style="background:#08090b;color:#fff;font-family:Segoe UI,sans-serif;text-align:center;padding-top:30vh">
<h1>🛠️ FRXN Stats está en mantenimiento</h1>
<p>Volveremos pronto.</p>
</body>`);

let activo = false;
const archivo = () => path.join(app.getPath('userData'), 'mantenimiento.json');

// Recuerda el último estado: sin conexión, una app bloqueada sigue bloqueada.
function cargar() {
  try { activo = JSON.parse(fs.readFileSync(archivo(), 'utf8')).mantenimiento === true; }
  catch (e) { /* primera vez */ }
}

async function revisar(url, alCambiar) {
  try {
    const r = await fetch(`${url}?t=${Date.now()}`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return;
    const nuevo = (await r.json()).mantenimiento === true;
    if (nuevo === activo) return;
    activo = nuevo;
    try { fs.writeFileSync(archivo(), JSON.stringify({ mantenimiento: activo })); } catch (e) { /* ignorar */ }
    alCambiar();
  } catch (e) { /* sin conexión o respuesta no válida: no cambia nada */ }
}

module.exports = { PAGINA, cargar, revisar, activo: () => activo };
