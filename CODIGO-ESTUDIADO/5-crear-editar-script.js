/**
 * ====================================================================
 * SCRIPT DE CREAR/EDITAR PRODUCTOS - crear-pro.html
 * ====================================================================
 * 
 * Este script es INTELIGENTE:
 * - Si hay parámetro ?id=X en la URL → EDITAR producto
 * - Si NO hay parámetro → CREAR producto nuevo
 * 
 * FUNCIONALIDADES:
 * - Carga datos del producto si es edición
 * - Vista previa en tiempo real
 * - Validaciones
 * - Guarda cambios en backend
 * - Redirecciona al listado
 * 
 * ====================================================================
 */

// ====================================================================
// VARIABLE GLOBAL
// ====================================================================
// Guardamos el ID si es edición (null si es creación)
let productoId = null;

/**
 * Se ejecuta cuando la página está completamente cargada
 */
window.addEventListener('load', function() {
  // 1. Verificar autenticación
  verificarAutenticacion();
  
  // 2. Detectar si es creación o edición
  // URLSearchParams analiza los parámetros de la URL
  const params = new URLSearchParams(window.location.search);
  productoId = params.get('id'); // null si no existe ?id=
  
  // 3. Si hay ID, cargar el producto para editar
  if (productoId) {
    cargarProducto(productoId);
  }

  // 4. Agregar listeners para vista previa en tiempo real
  document.getElementById('nombre').addEventListener('input', actualizarPreview);
  document.getElementById('descripcion').addEventListener('input', actualizarPreview);
  document.getElementById('precio').addEventListener('input', actualizarPreview);
  document.getElementById('stock').addEventListener('input', actualizarPreview);
  document.getElementById('imagen').addEventListener('input', actualizarPreview);
});

/**
 * ====================================================================
 * FUNCIÓN: cargarProducto(id)
 * ====================================================================
 * 
 * PROPÓSITO: Cargar datos de un producto existente para editar
 * 
 * PARÁMETROS:
 *   - id: ID del producto a cargar
 * 
 * PROCESO:
 *   1. Llamar a getProductoById(id) de api.js
 *   2. Llenar los campos del formulario con los datos
 *   3. Cambiar el título a "Editar Producto"
 *   4. Cambiar texto del botón a "Actualizar Producto"
 *   5. Actualizar vista previa
 *   6. Si hay error, mostrar mensaje
 */
async function cargarProducto(id) {
  try {
    // 1. Obtener datos del producto del backend
    const producto = await getProductoById(id);
    
    // 2. Llenar el formulario con los datos obtenidos
    document.getElementById('nombre').value = producto.nombre;
    document.getElementById('descripcion').value = producto.descripcion || '';
    document.getElementById('precio').value = producto.precio;
    document.getElementById('stock').value = producto.stock;
    document.getElementById('imagen').value = producto.imagen || '';
    
    // 3. Cambiar título de la página
    document.getElementById('titulo').textContent = 'Editar Producto';
    
    // 4. Cambiar texto del botón
    document.getElementById('btnGuardar').innerHTML = '<i class="fas fa-edit"></i> Actualizar Producto';
    
    // 5. Actualizar vista previa con los datos cargados
    actualizarPreview();
  } catch (error) {
    mostrarError('Error al cargar el producto: ' + error.message);
  }
}

/**
 * ====================================================================
 * FUNCIÓN: actualizarPreview()
 * ====================================================================
 * 
 * PROPÓSITO: Actualizar la vista previa del producto en tiempo real
 * 
 * PROCESO:
 *   1. Obtener valores actuales del formulario
 *   2. Actualizar texto en los elementos de preview
 *   3. Actualizar imagen (con validación)
 * 
 * NOTA: Se ejecuta cada vez que el usuario escribe en cualquier campo
 */
function actualizarPreview() {
  // 1. Obtener valores del formulario (o valores por defecto si están vacíos)
  const nombre = document.getElementById('nombre').value || 'Nombre del producto';
  const descripcion = document.getElementById('descripcion').value || 'Descripción del producto';
  const precio = document.getElementById('precio').value || '0';
  const stock = document.getElementById('stock').value || '0';
  const imagen = document.getElementById('imagen').value;

  // 2. Actualizar elementos de preview con los nuevos valores
  document.getElementById('previewNombre').textContent = nombre;
  document.getElementById('previewDescripcion').textContent = descripcion;
  
  // toLocaleString() formatea el número con separadores (ej: 30.000)
  document.getElementById('previewPrecio').textContent = 
    '$' + parseFloat(precio).toLocaleString('es-CO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  
  document.getElementById('previewStock').textContent = 'Stock: ' + stock;
  
  // 3. Actualizar imagen
  if (imagen) {
    // Si hay URL de imagen, mostrarla
    document.getElementById('imagenPreview').src = imagen;
    
    // Si la imagen falla en cargar, mostrar placeholder
    document.getElementById('imagenPreview').onerror = function() {
      this.src = 'https://via.placeholder.com/300x300?text=Imagen+No+Encontrada';
    };
  } else {
    // Si no hay URL, mostrar imagen por defecto
    document.getElementById('imagenPreview').src = 'https://via.placeholder.com/300x300?text=Sin+Imagen';
  }
}

/**
 * ====================================================================
 * FUNCIÓN: Manejar submit del formulario
 * ====================================================================
 * 
 * Se ejecuta cuando el usuario hace click en "Guardar" o "Actualizar"
 */
document.getElementById('formularioProducto').addEventListener('submit', async function(e) {
  // Prevenir envío normal del formulario
  e.preventDefault();

  // ====================================================================
  // PASO 1: OBTENER VALORES DEL FORMULARIO
  // ====================================================================
  const nombre = document.getElementById('nombre').value;
  const descripcion = document.getElementById('descripcion').value;
  const precio = document.getElementById('precio').value;
  const stock = document.getElementById('stock').value;
  const imagen = document.getElementById('imagen').value;
  const btnGuardar = document.getElementById('btnGuardar');

  // ====================================================================
  // PASO 2: VALIDAR CAMPOS REQUERIDOS
  // ====================================================================
  if (!nombre || !precio || stock === '') {
    mostrarError('Por favor completa los campos requeridos');
    return;
  }

  try {
    // ====================================================================
    // PASO 3: DESABILITAR BOTÓN MIENTRAS SE PROCESA
    // ====================================================================
    btnGuardar.disabled = true;

    // ====================================================================
    // PASO 4: DECIDIR SI ES CREACIÓN O EDICIÓN
    // ====================================================================
    if (productoId) {
      // MODO EDICIÓN
      btnGuardar.textContent = 'Actualizando...';
      
      // Llamar a updateProducto() de api.js
      const resultado = await updateProducto(
        productoId,
        nombre,
        descripcion,
        precio,
        stock,
        imagen
      );
      
      // Mostrar éxito
      mostrarExito(resultado.message || 'Producto actualizado exitosamente');
    } else {
      // MODO CREACIÓN
      btnGuardar.textContent = 'Creando...';
      
      // Llamar a createProducto() de api.js
      const resultado = await createProducto(
        nombre,
        descripcion,
        precio,
        stock,
        imagen
      );
      
      // Mostrar éxito
      mostrarExito('¡Producto creado exitosamente! Redirigiendo...');
      
      // Limpiar formulario
      document.getElementById('formularioProducto').reset();
    }

    // ====================================================================
    // PASO 5: REDIRECCIONAR AL LISTADO (DESPUÉS DE 2 SEGUNDOS)
    // ====================================================================
    // Esperamos un poco para que el usuario vea el mensaje de éxito
    setTimeout(() => {
      window.location.href = 'listado-pro.html';
    }, 2000);

  } catch (error) {
    // ====================================================================
    // PASO 6: MANEJAR ERRORES
    // ====================================================================
    console.error('Error:', error);
    mostrarError(error.message || 'Error al guardar el producto');
    
    // Volver a habilitar el botón
    btnGuardar.disabled = false;
    btnGuardar.textContent = productoId ? 'Actualizar Producto' : 'Guardar Producto';
  }
});

/**
 * ====================================================================
 * FUNCIÓN: mostrarError(mensaje)
 * ====================================================================
 * 
 * PROPÓSITO: Mostrar alerta de error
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
 * PROPÓSITO: Mostrar alerta de éxito
 */
function mostrarExito(mensaje) {
  const div = document.getElementById('mensajeExito');
  document.getElementById('textoExito').textContent = mensaje;
  div.style.display = 'block';
  document.getElementById('mensajeError').style.display = 'none';
}

/**
 * ====================================================================
 * FLUJO RESUMIDO
 * ====================================================================
 * 
 * CARGA DE LA PÁGINA:
 * 
 *   verificarAutenticacion()
 *      ↓ ¿Hay usuario?
 *      ├─ No → Redirigir a login
 *      └─ Sí → Continuar
 *      ↓
 *   const params = URLSearchParams(location.search)
 *   productoId = params.get('id')
 *      ↓ ¿Hay ?id= en la URL?
 *      ├─ No → MODO CREACIÓN
 *      │   └─ Mostrar formulario vacío
 *      │   └─ Botón dice "Guardar Producto"
 *      │
 *      └─ Sí → MODO EDICIÓN
 *         └─ cargarProducto(id)
 *         └─ Llenar formulario con datos
 *         └─ Botón cambia a "Actualizar Producto"
 * 
 * USER INTERACTÚA:
 *   
 *   Usuario escribe en los campos
 *      ↓
 *   Se ejecuta actualizarPreview() en CADA keystroke
 *      ↓
 *   Vista previa se actualiza en tiempo real
 * 
 * USER HACE CLICK EN BOTÓN:
 *   
 *   Click en "Guardar" o "Actualizar"
 *      ↓
 *   Validar campos requeridos
 *      ├─ Falta algo → Mostrar error y DETENER
 *      └─ Todo correcto → Continuar
 *      ↓
 *   ¿Es creación o edición?
 *      ├─ Creación → await createProducto(...)
 *      └─ Edición → await updateProducto(...)
 *      ↓
 *   ✅ Si es exitoso:
 *      - Mostrar "¡Éxito!"
 *      - Esperar 2 segundos
 *      - Redireccionar a listado-pro.html
 *      ↓
 *   ❌ Si hay error:
 *      - Mostrar mensaje de error
 *      - Mantener formulario (para que intente de nuevo)
 * 
 * ====================================================================
 */
