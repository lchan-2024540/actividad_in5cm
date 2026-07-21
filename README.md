# ServidorCRUD

## Objetivo
Implementar un servidor HTTP nativo con Node.js (sin utilizar Express) que exponga
un CRUD completo de **Productos** y **Clientes**, persistiendo la información en
archivos JSON y respondiendo siempre en formato `application/json`.

## Tecnologías utilizadas
- Node.js
- Módulo nativo `http`
- Módulo nativo `fs/promises` (persistencia en archivos JSON)
- pnpm (gestor de paquetes)
- Postman (pruebas de la API)

## Instalación
1. Clonar o descomprimir el proyecto.
2. Instalar dependencias:

```bash
pnpm install
```

## Ejecución
Modo desarrollo (con recarga automática usando nodemon):

```bash
pnpm run dev
```

Modo normal:

```bash
pnpm start
```

El servidor iniciará en:

```
http://localhost:3000
```

## Estructura del proyecto
```
ServidorCRUD
│
├── server.js
├── package.json
├── routes
│   ├── productos.js
│   └── clientes.js
├── controllers
│   ├── productosController.js
│   └── clientesController.js
├── data
│   ├── productos.json
│   └── clientes.json
└── README.md
```

## Rutas disponibles

### Productos
| Método | Ruta              | Descripción         |
|--------|-------------------|----------------------|
| GET    | /productos        | Mostrar todos        |
| GET    | /productos/:id    | Buscar uno por id    |
| POST   | /productos        | Agregar un producto  |
| PUT    | /productos/:id    | Actualizar producto  |
| DELETE | /productos/:id    | Eliminar producto    |

Cada producto contiene: `id`, `nombre`, `descripcion`, `precio`, `stock`, `categoria`, `estado`.

Validaciones: no se permite precio negativo, stock negativo, nombre vacío, categoría vacía o id repetido.

### Clientes
| Método | Ruta            | Descripción         |
|--------|------------------|----------------------|
| GET    | /clientes        | Mostrar todos        |
| GET    | /clientes/:id    | Buscar uno por id    |
| POST   | /clientes        | Agregar un cliente   |
| PUT    | /clientes/:id    | Actualizar cliente   |
| DELETE | /clientes/:id    | Eliminar cliente     |

Cada cliente contiene: `id`, `nombre`, `apellido`, `correo`, `telefono`, `direccion`, `estado`.

Validaciones: no se permite correo vacío, teléfono vacío, correo repetido, nombre vacío o apellido vacío.

## Manejo de errores
El servidor responde con el código y mensaje adecuado en los siguientes casos:
- Ruta inexistente → `404`
- Método no soportado en una ruta existente → `404`
- Producto o cliente inexistente → `404`
- JSON inválido en el body → `400`
- Validaciones de negocio (campos vacíos, negativos, repetidos) → `400`
