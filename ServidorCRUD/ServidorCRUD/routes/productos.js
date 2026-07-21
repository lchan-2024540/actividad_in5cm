const controlador = require('../controllers/productosController');

// partesRuta llega como ['productos'] o ['productos', '3']
// Devuelve true si encontró una ruta que coincide, false si no
async function manejarRutaProductos(req, res, metodo, partesRuta, body) {
  // /productos
  if (partesRuta.length === 1) {
    if (metodo === 'GET') {
      await controlador.obtenerTodos(req, res);
      return true;
    }

    if (metodo === 'POST') {
      await controlador.crear(req, res, body);
      return true;
    }
  }

  // /productos/:id
  if (partesRuta.length === 2) {
    const id = Number(partesRuta[1]);

    if (metodo === 'GET') {
      await controlador.obtenerPorId(req, res, id);
      return true;
    }

    if (metodo === 'PUT') {
      await controlador.actualizar(req, res, id, body);
      return true;
    }

    if (metodo === 'DELETE') {
      await controlador.eliminar(req, res, id);
      return true;
    }
  }

  return false;
}

module.exports = manejarRutaProductos;
