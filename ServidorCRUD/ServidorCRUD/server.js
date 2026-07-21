const http = require('http');
const url = require('url');

const manejarRutaProductos = require('./routes/productos');
const manejarRutaClientes = require('./routes/clientes');

const PUERTO = 3000;

// Lee el body de la petición (POST/PUT) y lo convierte en un objeto JS
function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    let datos = '';

    req.on('data', (fragmento) => {
      datos += fragmento;
    });

    req.on('end', () => {
      if (!datos) {
        resolve({});
        return;
      }

      try {
        const json = JSON.parse(datos);
        resolve(json);
      } catch (error) {
        reject(error);
      }
    });

    req.on('error', (error) => {
      reject(error);
    });
  });
}

const servidor = http.createServer(async (req, res) => {
  const urlParseada = url.parse(req.url, true);
  const ruta = urlParseada.pathname;
  const metodo = req.method;

  // Divide la ruta en partes, ej: "/productos/3" -> ["productos", "3"]
  const partesRuta = ruta.split('/').filter((parte) => parte !== '');

  // Si el método es POST o PUT, se intenta leer y parsear el body en JSON
  let cuerpo = {};
  if (metodo === 'POST' || metodo === 'PUT') {
    try {
      cuerpo = await leerCuerpo(req);
    } catch (error) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'JSON inválido en el cuerpo de la petición' }));
      return;
    }
  }

  // Ruta base vacía
  if (partesRuta.length === 0) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ mensaje: 'Bienvenido al servidor CRUD de Productos y Clientes' }));
    return;
  }

  // Enrutamiento hacia productos
  if (partesRuta[0] === 'productos') {
    const coincide = await manejarRutaProductos(req, res, metodo, partesRuta, cuerpo);
    if (!coincide) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Método no soportado para esta ruta' }));
    }
    return;
  }

  // Enrutamiento hacia clientes
  if (partesRuta[0] === 'clientes') {
    const coincide = await manejarRutaClientes(req, res, metodo, partesRuta, cuerpo);
    if (!coincide) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Método no soportado para esta ruta' }));
    }
    return;
  }

  // Ninguna ruta coincidió
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
});

servidor.listen(PUERTO, () => {
  console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});
