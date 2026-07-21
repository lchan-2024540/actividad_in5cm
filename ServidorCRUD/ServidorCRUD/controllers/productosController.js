const fs = require('fs').promises;
const path = require('path');

const rutaArchivo = path.join(__dirname, '../data/productos.json');

// Lee el archivo productos.json y lo convierte en un arreglo de JavaScript
async function leerProductos() {
  try {
    const contenido = await fs.readFile(rutaArchivo, 'utf-8');
    return JSON.parse(contenido);
  } catch (error) {
    return [];
  }
}

// Guarda el arreglo de productos en el archivo productos.json
async function guardarProductos(productos) {
  await fs.writeFile(rutaArchivo, JSON.stringify(productos, null, 2));
}

// Función auxiliar para responder siempre en formato JSON
function enviarJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// GET /productos
async function obtenerTodos(req, res) {
  const productos = await leerProductos();
  enviarJSON(res, 200, productos);
}

// GET /productos/:id
async function obtenerPorId(req, res, id) {
  const productos = await leerProductos();

  let productoEncontrado = null;
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].id === id) {
      productoEncontrado = productos[i];
      break;
    }
  }

  if (!productoEncontrado) {
    enviarJSON(res, 404, { error: 'Producto no encontrado' });
    return;
  }

  enviarJSON(res, 200, productoEncontrado);
}

// POST /productos
async function crear(req, res, body) {
  const productos = await leerProductos();

  // Validaciones
  if (body.nombre === undefined || String(body.nombre).trim() === '') {
    enviarJSON(res, 400, { error: 'El nombre no puede estar vacío' });
    return;
  }

  if (body.categoria === undefined || String(body.categoria).trim() === '') {
    enviarJSON(res, 400, { error: 'La categoría no puede estar vacía' });
    return;
  }

  if (typeof body.precio !== 'number' || body.precio < 0) {
    enviarJSON(res, 400, { error: 'El precio no puede ser negativo' });
    return;
  }

  if (typeof body.stock !== 'number' || body.stock < 0) {
    enviarJSON(res, 400, { error: 'El stock no puede ser negativo' });
    return;
  }

  if (body.id === undefined) {
    enviarJSON(res, 400, { error: 'El id es obligatorio' });
    return;
  }

  let idRepetido = false;
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].id === body.id) {
      idRepetido = true;
      break;
    }
  }

  if (idRepetido) {
    enviarJSON(res, 400, { error: 'Ya existe un producto con ese id' });
    return;
  }

  const nuevoProducto = {
    id: body.id,
    nombre: body.nombre,
    descripcion: body.descripcion !== undefined ? body.descripcion : '',
    precio: body.precio,
    stock: body.stock,
    categoria: body.categoria,
    estado: body.estado !== undefined ? body.estado : 'activo'
  };

  productos.push(nuevoProducto);
  await guardarProductos(productos);

  enviarJSON(res, 201, nuevoProducto);
}

// PUT /productos/:id
async function actualizar(req, res, id, body) {
  const productos = await leerProductos();

  let indice = -1;
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].id === id) {
      indice = i;
      break;
    }
  }

  if (indice === -1) {
    enviarJSON(res, 404, { error: 'Producto no encontrado' });
    return;
  }

  if (body.nombre !== undefined && String(body.nombre).trim() === '') {
    enviarJSON(res, 400, { error: 'El nombre no puede estar vacío' });
    return;
  }

  if (body.categoria !== undefined && String(body.categoria).trim() === '') {
    enviarJSON(res, 400, { error: 'La categoría no puede estar vacía' });
    return;
  }

  if (body.precio !== undefined && (typeof body.precio !== 'number' || body.precio < 0)) {
    enviarJSON(res, 400, { error: 'El precio no puede ser negativo' });
    return;
  }

  if (body.stock !== undefined && (typeof body.stock !== 'number' || body.stock < 0)) {
    enviarJSON(res, 400, { error: 'El stock no puede ser negativo' });
    return;
  }

  const productoActual = productos[indice];

  const productoActualizado = {
    id: productoActual.id,
    nombre: body.nombre !== undefined ? body.nombre : productoActual.nombre,
    descripcion: body.descripcion !== undefined ? body.descripcion : productoActual.descripcion,
    precio: body.precio !== undefined ? body.precio : productoActual.precio,
    stock: body.stock !== undefined ? body.stock : productoActual.stock,
    categoria: body.categoria !== undefined ? body.categoria : productoActual.categoria,
    estado: body.estado !== undefined ? body.estado : productoActual.estado
  };

  productos[indice] = productoActualizado;
  await guardarProductos(productos);

  enviarJSON(res, 200, productoActualizado);
}

// DELETE /productos/:id
async function eliminar(req, res, id) {
  const productos = await leerProductos();

  let indice = -1;
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].id === id) {
      indice = i;
      break;
    }
  }

  if (indice === -1) {
    enviarJSON(res, 404, { error: 'Producto no encontrado' });
    return;
  }

  const productoEliminado = productos[indice];
  productos.splice(indice, 1);
  await guardarProductos(productos);

  enviarJSON(res, 200, { mensaje: 'Producto eliminado correctamente', producto: productoEliminado });
}

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
};
