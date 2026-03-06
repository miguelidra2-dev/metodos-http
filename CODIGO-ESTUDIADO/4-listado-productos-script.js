/**
 * ====================================================================
 * SCRIPT DEL LISTADO DE PRODUCTOS - listado-pro.html
 * ====================================================================
 * 
 * Este script maneja:
 * - Verificación de autenticación
 * - Carga de productos
 * - Búsqueda de productos
 * - Mostrar información del usuario
 * - Botones de editar/eliminar
 * - Restricción de permisos por rol
 * - Logout
 * 
 * ====================================================================
 */

// ====================================================================
// VARIABLES GLOBALES
// ====================================================================
// Array para guardar los productos actuales (útil para búsqueda)
let productosActuales = [];

/**
 * Se ejecuta cuando la página está completamente cargada
 */
window.addEventListener('load', function() {
  // 1. Verificar que el usuario esté autenticado
  verificarAutenticacion();
  
  // 2. Mostrar información del usuario en la pantalla
  cargarUsuarioInfo();
  
  // 3. Cargar la lista de productos desde el backend
  cargarProductos();
});

/**
 * ====================================================================
 * FUNCIÓN: cargarUsuarioInfo()
 * ====================================================================
 * 
 * PROPÓSITO: Mostrar el nombre y rol del usuario en la interfaz
 * 
 * PROCESO:
 *   1. Obtiene usuario de la sesión (localStorage)
 *   2. Extrae usuario.usuario y usuario.rol
 *   3. Los muestra en elementos HTML específicos
 */
function cargarUsuarioInfo() {
  // 1. Obtener usuario de la sesión
  const usuario = getUsuarioSesion();
  
  // 2. Si no hay usuario, no hacer nada (ya está redirigido)
  if (usuario) {
    // 3. Mostrar nombre de usuario en el topbar
    document.getElementById('nombreUsuario').textContent = `Usuario: ${usuario.usuario}`;
    
    // 4. Mostrar rol en el topbar
    document.getElementById('rolUsuario').textContent = `Rol: ${usuario.rol}`;
  }
}

/**
 * ====================================================================
 * FUNCIÓN: cargarProductos()
 * ====================================================================
 * 
 * PROPÓSITO: Obtener todos los productos del backend y mostrarlos
 * 
 * PROCESO:
 *   1. Llama a getProductos() de api.js
 *   2. Guarda resultado en productosActuales
 *   3. Llama a mostrarProductos() para renderizarlos
 *   4. Si hay error, muestra mensaje
 */
async function cargarProductos() {
  try {
    // 1. Hacer petición al backend
    const productos = await getProductos();
    
    // 2. Guardar en variable global
    productosActuales = productos;
    
    // 3. Renderizar en la tabla
    mostrarProductos(productos);
  } catch (error) {
    // Mostrar error si algo falla
    mostrarError('Error al cargar productos: ' + error.message);
  }
}

/**
 * ====================================================================
 * FUNCIÓN: mostrarProductos(productos)
 * ====================================================================
 * 
 * PROPÓSITO: Renderizar los productos en una tabla HTML
 * 
 * PARÁMETROS:
 *   - productos: array de objetos producto
 * 
 * PROCESO:
 *   1. Obtener elemento tbody de la tabla
 *   2. Si no hay productos, mostrar mensaje
 *   3. Si hay productos, generar filas HTML con:
 *      - ID, nombre, descripción, precio, stock
 *      - Botón editar (todos)
 *      - Botón eliminar (solo admin - condicional)
 * 
 * NOTA: Usa template literals (backticks) para HTML dinámico
 */
function mostrarProductos(productos) {
  // 1. Obtener elemento donde irán los productos
  const tbody = document.getElementById('productosBody');
  
  // 2. Validar si hay productos
  if (!productos || productos.length === 0) {
    // Si no hay, mostrar mensaje
    tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-3">No hay productos disponibles</td></tr>';
    return;
  }

  // 3. Generar HTML para cada producto
  // map() transforma cada producto en una fila HTML
  // join('') une todas las filas sin separador
  tbody.innerHTML = productos.map(producto => `
    <tr>
      <td><strong>${producto.id}</strong></td>
      <td>${producto.nombre}</td>
      <td>${producto.descripcion || 'N/A'}</td>
      <td>$${parseFloat(producto.precio).toLocaleString('es-CO')}</td>
      <td>
        <span class="badge ${producto.stock > 0 ? 'badge-success' : 'badge-danger'}">
          ${producto.stock}
        </span>
      </td>
      <td>
        ${producto.imagen ? `<img src="${producto.imagen}" alt="${producto.nombre}" width="50" height="50" class="rounded">` : 'Sin imagen'}
      </td>
      <td>
        <!-- Botón Editar (para todos) -->
        <button class="btn btn-sm btn-warning" onclick="editarProducto(${producto.id})">
          <i class="fas fa-edit"></i> Editar
        </button>
        <!-- Botón Eliminar (SOLO ADMIN) -->
        ${esAdministrador() ? `
          <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${producto.id})">
            <i class="fas fa-trash"></i> Eliminar
          </button>
        ` : ''}
      </td>
    </tr>
  `).join('');
}

/**
 * ====================================================================
 * FUNCIÓN: buscarProductos(event)
 * ====================================================================
 * 
 * PROPÓSITO: Buscar productos por nombre o descripción
 * 
 * PARÁMETROS:
 *   - event: objeto del evento submit del formulario
 * 
 * PROCESO:
 *   1. Prevenir que se envíe el formulario normalmente
 *   2. Obtener término de búsqueda
 *   3. Si está vacío, cargar todos los productos
 *   4. Si hay búsqueda, llamar a getProductos(busqueda)
 *   5. Mostrar resultados
 *   6. Mostrar mensaje de cuántos se encontraron
 */
async function buscarProductos(event) {
  // 1. Prevenir recarga de página
  event.preventDefault();
  
  // 2. Obtener término de búsqueda
  const busqueda = document.getElementById('searchInput').value.trim();
  
  // 3. Si está vacío, mostrar todos
  if (!busqueda) {
    cargarProductos();
    return;
  }

  try {
    // 4. Llamar a getProductos con el término
    const productos = await getProductos(busqueda);
    
    // 5. Guardar y mostrar resultados
    productosActuales = productos;
    mostrarProductos(productos);
    
    // 6. Mostrar mensaje de éxito
    mostrarExito(`Se encontraron ${productos.length} producto(s)`);
  } catch (error) {
    mostrarError('Error en la búsqueda: ' + error.message);
  }
}

/**
 * ====================================================================
 * FUNCIÓN: resetBusqueda()
 * ====================================================================
 * 
 * PROPÓSITO: Limpiar búsqueda y mostrar todos los productos
 * 
 * PROCESO:
 *   1. Limpiar campo de búsqueda
 *   2. Cargar todos los productos nuevamente
 */
function resetBusqueda() {
  // 1. Limpiar campo
  document.getElementById('searchInput').value = '';
  
  // 2. Cargar todos
  cargarProductos();
}

/**
 * ====================================================================
 * FUNCIÓN: editarProducto(id)
 * ====================================================================
 * 
 * PROPÓSITO: Redirigir a la página de edición con el ID
 * 
 * PARÁMETROS:
 *   - id: ID del producto a editar
 * 
 * PROCESO:
 *   1. Construir URL con parámetro ?id=
 *   2. Redireccionar a crear-pro.html
 * 
 * NOTA: crear-pro.html detectará el parámetro id y cargará el producto
 */
function editarProducto(id) {
  // Redireccionar con parámetro ?id=5
  window.location.href = `crear-pro.html?id=${id}`;
}

/**
 * ====================================================================
 * FUNCIÓN: eliminarProducto(id)
 * ====================================================================
 * 
 * PROPÓSITO: Eliminar un producto (SOLO ADMIN)
 * 
 * PARÁMETROS:
 *   - id: ID del producto a eliminar
 * 
 * VALIDACIONES:
 *   - ✅ Solo admin ve el botón (condicional en HTML)
 *   - ✅ Backend valida que sea admin
 *   - ✅ Pide confirmación antes de eliminar
 * 
 * PROCESO:
 *   1. Pedir confirmación al usuario
 *   2. Si cancela, detener
 *   3. Si confirma, llamar a deleteProducto()
 *   4. Mostrar mensaje de éxito
 *   5. Recargar listado
 */
async function eliminarProducto(id) {
  // 1. Pedir confirmación
  if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
    return; // Si dice que no, detener aquí
  }

  try {
    // 2. Llamar a deleteProducto() de api.js
    const resultado = await deleteProducto(id);
    
    // 3. Mostrar éxito
    mostrarExito(resultado.message || 'Producto eliminado exitosamente');
    
    // 4. Recargar lista de productos
    cargarProductos();
  } catch (error) {
    // Si hay error (ej: no es admin), mostrar
    mostrarError(error.message || 'Error al eliminar el producto');
  }
}

/**
 * ====================================================================
 * FUNCIÓN: cerrarSesion()
 * ====================================================================
 * 
 * PROPÓSITO: Cerrar la sesión del usuario
 * 
 * PROCESO:
 *   1. Pedir confirmación
 *   2. Si confirma:
 *      - Llamar a logout() de api.js (limpia localStorage)
 *      - Redireccionar a login.html
 */
function cerrarSesion() {
  // 1. Pedir confirmación
  if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
    // 2. Limpiar localStorage
    logout();
    
    // 3. Redireccionar
    window.location.href = 'login.html';
  }
}

/**
 * ====================================================================
 * FUNCIÓN: mostrarError(mensaje)
 * ====================================================================
 * 
 * PROPÓSITO: Mostrar alerta de error en la pantalla
 * 
 * PARÁMETROS:
 *   - mensaje: string con el texto del error
 */
function mostrarError(mensaje) {
  const div = document.getElementById('mensajeError');
  document.getElementById('textoError').textContent = mensaje;
  div.style.display = 'block';
  document.getElementById('mensajeExito').style.display = 'none';
}

/**
 * ====================================================================
 * FUNCIÓN: mostrarExito(mensaje)
 * ====================================================================
 * 
 * PROPÓSITO: Mostrar alerta de éxito en la pantalla
 * 
 * PARÁMETROS:
 *   - mensaje: string con el texto de éxito
 */
function mostrarExito(mensaje) {
  const div = document.getElementById('mensajeExito');
  document.getElementById('textoExito').textContent = mensaje;
  div.style.display = 'block';
  document.getElementById('mensajeError').style.display = 'none';
}

/**
 * ====================================================================
 * FLUJO RESUMIDO DE LA PÁGINA
 * ====================================================================
 * 
 * CARGA INICIAL:
 *   1. verificarAutenticacion()
 *      └─ ¿Hay usuario en localStorage?
 *         ├─ No → Redirigir a login.html
 *         └─ Sí → Continuar
 *   
 *   2. cargarUsuarioInfo()
 *      └─ Mostrar usuario y rol en topbar
 *   
 *   3. cargarProductos()
 *      └─ Obtener lista de productos
 *      └─ mostrarProductos() renderiza tabla
 * 
 * ACCIONES DEL USUARIO:
 *   - Escribe en buscador → buscarProductos()
 *   - Click "Limpiar búsqueda" → resetBusqueda()
 *   - Click "Editar" → editarProducto(id)
 *   - Click "Eliminar" (solo admin) → eliminarProducto(id)
 *   - Click "Logout" → cerrarSesion()
 * 
 * ====================================================================
 */
