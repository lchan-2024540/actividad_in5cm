const fs = require('fs').promises;
const path = require('path');

const rutaArchivo = path.join(__dirname, '../data/clientes.json');

// Lee el archivo clientes.json y lo convierte en un arreglo de JavaScript
async function leerClientes() {
  try {
    const contenido = await fs.readFile(rutaArchivo, 'utf-8');
    return JSON.parse(contenido);
  } catch (error) {
    return [];
  }
}

// Guarda el arreglo de clientes en el archivo clientes.json
async function guardarClientes(clientes) {
  await fs.writeFile(rutaArchivo, JSON.stringify(clientes, null, 2));
}

// Función auxiliar para responder siempre en formato JSON
function enviarJSON(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// GET /clientes
async function obtenerTodos(req, res) {
  const clientes = await leerClientes();
  enviarJSON(res, 200, clientes);
}

// GET /clientes/:id
async function obtenerPorId(req, res, id) {
  const clientes = await leerClientes();

  let clienteEncontrado = null;
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === id) {
      clienteEncontrado = clientes[i];
      break;
    }
  }

  if (!clienteEncontrado) {
    enviarJSON(res, 404, { error: 'Cliente no encontrado' });
    return;
  }

  enviarJSON(res, 200, clienteEncontrado);
}

// POST /clientes
async function crear(req, res, body) {
  const clientes = await leerClientes();

  // Validaciones
  if (body.nombre === undefined || String(body.nombre).trim() === '') {
    enviarJSON(res, 400, { error: 'El nombre no puede estar vacío' });
    return;
  }

  if (body.apellido === undefined || String(body.apellido).trim() === '') {
    enviarJSON(res, 400, { error: 'El apellido no puede estar vacío' });
    return;
  }

  if (body.correo === undefined || String(body.correo).trim() === '') {
    enviarJSON(res, 400, { error: 'El correo no puede estar vacío' });
    return;
  }

  if (body.telefono === undefined || String(body.telefono).trim() === '') {
    enviarJSON(res, 400, { error: 'El teléfono no puede estar vacío' });
    return;
  }

  if (body.id === undefined) {
    enviarJSON(res, 400, { error: 'El id es obligatorio' });
    return;
  }

  let idRepetido = false;
  let correoRepetido = false;
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === body.id) {
      idRepetido = true;
    }
    if (clientes[i].correo === body.correo) {
      correoRepetido = true;
    }
  }

  if (idRepetido) {
    enviarJSON(res, 400, { error: 'Ya existe un cliente con ese id' });
    return;
  }

  if (correoRepetido) {
    enviarJSON(res, 400, { error: 'Ya existe un cliente con ese correo' });
    return;
  }

  const nuevoCliente = {
    id: body.id,
    nombre: body.nombre,
    apellido: body.apellido,
    correo: body.correo,
    telefono: body.telefono,
    direccion: body.direccion !== undefined ? body.direccion : '',
    estado: body.estado !== undefined ? body.estado : 'activo'
  };

  clientes.push(nuevoCliente);
  await guardarClientes(clientes);

  enviarJSON(res, 201, nuevoCliente);
}

// PUT /clientes/:id
async function actualizar(req, res, id, body) {
  const clientes = await leerClientes();

  let indice = -1;
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === id) {
      indice = i;
      break;
    }
  }

  if (indice === -1) {
    enviarJSON(res, 404, { error: 'Cliente no encontrado' });
    return;
  }

  if (body.nombre !== undefined && String(body.nombre).trim() === '') {
    enviarJSON(res, 400, { error: 'El nombre no puede estar vacío' });
    return;
  }

  if (body.apellido !== undefined && String(body.apellido).trim() === '') {
    enviarJSON(res, 400, { error: 'El apellido no puede estar vacío' });
    return;
  }

  if (body.correo !== undefined && String(body.correo).trim() === '') {
    enviarJSON(res, 400, { error: 'El correo no puede estar vacío' });
    return;
  }

  if (body.telefono !== undefined && String(body.telefono).trim() === '') {
    enviarJSON(res, 400, { error: 'El teléfono no puede estar vacío' });
    return;
  }

  // Si viene un correo nuevo, verificar que no pertenezca a otro cliente
  if (body.correo !== undefined) {
    for (let i = 0; i < clientes.length; i++) {
      if (clientes[i].correo === body.correo && clientes[i].id !== id) {
        enviarJSON(res, 400, { error: 'Ya existe un cliente con ese correo' });
        return;
      }
    }
  }

  const clienteActual = clientes[indice];

  const clienteActualizado = {
    id: clienteActual.id,
    nombre: body.nombre !== undefined ? body.nombre : clienteActual.nombre,
    apellido: body.apellido !== undefined ? body.apellido : clienteActual.apellido,
    correo: body.correo !== undefined ? body.correo : clienteActual.correo,
    telefono: body.telefono !== undefined ? body.telefono : clienteActual.telefono,
    direccion: body.direccion !== undefined ? body.direccion : clienteActual.direccion,
    estado: body.estado !== undefined ? body.estado : clienteActual.estado
  };

  clientes[indice] = clienteActualizado;
  await guardarClientes(clientes);

  enviarJSON(res, 200, clienteActualizado);
}

// DELETE /clientes/:id
async function eliminar(req, res, id) {
  const clientes = await leerClientes();

  let indice = -1;
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === id) {
      indice = i;
      break;
    }
  }

  if (indice === -1) {
    enviarJSON(res, 404, { error: 'Cliente no encontrado' });
    return;
  }

  const clienteEliminado = clientes[indice];
  clientes.splice(indice, 1);
  await guardarClientes(clientes);

  enviarJSON(res, 200, { mensaje: 'Cliente eliminado correctamente', cliente: clienteEliminado });
}

module.exports = {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  eliminar
};
