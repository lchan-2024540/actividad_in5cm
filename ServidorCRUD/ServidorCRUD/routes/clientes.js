const controlador = require('../controllers/clientesController');

// partesRuta llega como ['clientes'] o ['clientes', '3']
// Devuelve true si encontró una ruta que coincide, false si no
async function manejarRutaClientes(req, res, metodo, partesRuta, body) {
  // /clientes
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

  // /clientes/:id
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

module.exports = manejarRutaClientes;
