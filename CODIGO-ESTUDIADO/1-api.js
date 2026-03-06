/**
 * ====================================================================
 * SERVICIO DE API - api.js
 * ====================================================================
 * 
 * Este archivo es el CENTRO de toda comunicación entre el Frontend
 * y el Backend. Contiene funciones para:
 * - Autenticación (login, registro)
 * - CRUD de productos (crear, leer, actualizar, eliminar)
 * - Búsqueda de productos
 * - Gestión de sesión
 * 
 * URL BASE: http://localhost:3000/api
 * 
 * ====================================================================
 */

// URL BASE de la API
const API_URL = "http://localhost:3000/api";

/**
 * ====================================================================
 * SECCIÓN 1: AUTENTICACIÓN
 * ====================================================================
 */

/**
 * login(usuario, contrasena)
 * 
 * FUNCIÓN: Permite que el usuario inicie sesión
 * 
 * PARÁMETROS:
 *   - usuario: string (nombre de usuario)
 *   - contrasena: string (contraseña)
 * 
 * PROCESO:
 *   1. Hace fetch POST a /api/login
 *   2. Envía usuario y contraseña como JSON
 *   3. Backend valida en la base de datos
 *   4. Si es correcto, retorna {id, usuario, rol}
 *   5. Frontend guarda en localStorage
 * 
 * RETORNA:
 *   - {id, usuario, rol} si es exitoso
 *   - Lanza error si falla
 * 
 * EJEMPLO DE USO:
 *   try {
 *     const usuario = await login("admin", "admin12345");
 *     console.log(usuario); // {id: 1, usuario: "admin", rol: "administrador"}
 *   } catch(error) {
 *     console.log(error.message); // "Credenciales incorrectas"
 *   }
 */
async function login(usuario, contrasena) {
  try {
    // 1. Hacer petición HTTP POST a /api/login
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ usuario, contrasena }),
    });

    // 2. Convertir respuesta a JSON
    const data = await response.json();

    // 3. Si no fue exitoso (status >= 400), lanzar error
    if (!response.ok) {
      throw new Error(data.message || "Error en el login");
    }

    // 4. Guardar usuario en localStorage para mantener sesión
    localStorage.setItem("usuario", JSON.stringify(data));

    // 5. Retornar datos del usuario
    return data;
  } catch (error) {
    console.error("Error en login:", error);
    throw error; // Re-lanzar el error para que el HTML lo maneje
  }
}

/**
 * register(usuario, contrasena, confirmarContrasena)
 * 
 * FUNCIÓN: Permite que un nuevo usuario se registre
 * 
 * PARÁMETROS:
 *   - usuario: string (nombre de usuario único)
 *   - contrasena: string (mínimo 6 caracteres)
 *   - confirmarContrasena: string (debe coincidir)
 * 
 * PROCESO:
 *   1. Hace fetch POST a /api/register
 *   2. Envía datos al backend
 *   3. Backend valida:
 *      - Campos requeridos
 *      - Contraseñas coinciden
 *      - Usuario no exista
 *      - Contraseña >= 6 caracteres
 *   4. Si es válido, crea el usuario con rol "vendedor"
 *   5. Retorna {id, usuario, rol}
 * 
 * RETORNA:
 *   - {id, usuario, rol} si es exitoso
 *   - Lanza error si falla
 * 
 * EJEMPLO DE USO:
 *   try {
 *     const resultado = await register("nuevo", "123456", "123456");
 *     console.log("Usuario creado:", resultado);
 *   } catch(error) {
 *     console.log(error.message); // "El usuario ya existe" o similar
 *   }
 */
async function register(usuario, contrasena, confirmarContrasena) {
  try {
    // 1. Hacer petición HTTP POST a /api/register
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ usuario, contrasena, confirmarContrasena, rol: "vendedor" }),
    });

    // 2. Convertir respuesta a JSON
    const data = await response.json();

    // 3. Si no fue exitoso, lanzar error
    if (!response.ok) {
      throw new Error(data.message || "Error en el registro");
    }

    // 4. Retornar datos del nuevo usuario
    return data;
  } catch (error) {
    console.error("Error en registro:", error);
    throw error;
  }
}

/**
 * getUsuarioSesion()
 * 
 * FUNCIÓN: Obtiene los datos del usuario actual de localStorage
 * 
 * PARÁMETROS: Ninguno
 * 
 * RETORNA:
 *   - Objeto {id, usuario, rol} si hay sesión activa
 *   - null si no hay sesión
 * 
 * EJEMPLO DE USO:
 *   const usuario = getUsuarioSesion();
 *   if (usuario) {
 *     console.log(`Hola ${usuario.usuario}, tu rol es: ${usuario.rol}`);
 *   } else {
 *     console.log("No hay sesión activa");
 *   }
 */
function getUsuarioSesion() {
  // localStorage.getItem retorna string o null
  const usuarioJSON = localStorage.getItem("usuario");
  
  // Si no existe, retornar null
  if (!usuarioJSON) {
    return null;
  }
  
  // Si existe, convertir de JSON a objeto JavaScript
  return JSON.parse(usuarioJSON);
}

/**
 * logout()
 * 
 * FUNCIÓN: Cierra la sesión del usuario
 * 
 * PARÁMETROS: Ninguno
 * 
 * PROCESO:
 *   1. Elimina el usuario de localStorage
 *   2. La sesión se considera cerrada
 * 
 * EJEMPLO DE USO:
 *   logout();
 *   // Usuario ya no está autenticado
 */
function logout() {
  // Eliminar usuario de localStorage
  localStorage.removeItem("usuario");
}

/**
 * ====================================================================
 * SECCIÓN 2: PRODUCTOS - CRUD COMPLETO
 * ====================================================================
 */

/**
 * getProductos(busqueda = null)
 * 
 * FUNCIÓN: Obtiene la lista de productos, con opción de búsqueda
 * 
 * PARÁMETROS:
 *   - busqueda: string OPCIONAL
 *     Si se proporciona, filtra productos por nombre/descripción
 * 
 * PROCESO:
 *   1. Si no hay búsqueda: GET /api/productos (todos)
 *   2. Si hay búsqueda: GET /api/productos?busqueda=termino
 *   3. Backend retorna array de productos
 * 
 * RETORNA:
 *   - Array de objetos producto: [{id, nombre, precio, stock, imagen, ...}]
 *   - Array vacío [] si no hay productos
 * 
 * EJEMPLO DE USO:
 *   // Obtener todos los productos
 *   const todos = await getProductos();
 *   console.log(todos); // [{id: 1, nombre: "Hamburguesa", ...}, ...]
 *   
 *   // Buscar específicos
 *   const hamburguesas = await getProductos("Hamburguesa");
 *   console.log(hamburguesas); // Solo productos que contengan "Hamburguesa"
 */
async function getProductos(busqueda = null) {
  try {
    // 1. Construir URL
    let url = `${API_URL}/productos`;
    
    // Si hay búsqueda, agregar parámetro
    if (busqueda) {
      // encodeURIComponent escapa caracteres especiales
      url += `?busqueda=${encodeURIComponent(busqueda)}`;
    }

    // 2. Hacer petición GET
    const response = await fetch(url);

    // 3. Si falla, lanzar error
    if (!response.ok) {
      throw new Error("Error al obtener productos");
    }

    // 4. Convertir respuesta a JSON (array de productos)
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error al obtener productos:", error);
    throw error;
  }
}

/**
 * getProductoById(id)
 * 
 * FUNCIÓN: Obtiene un producto específico por su ID
 * 
 * PARÁMETROS:
 *   - id: número (ID del producto)
 * 
 * PROCESO:
 *   GET /api/productos/:id
 * 
 * RETORNA:
 *   - {id, nombre, precio, stock, imagen, ...} si existe
 *   - Lanza error si no existe
 * 
 * EJEMPLO DE USO:
 *   const producto = await getProductoById(5);
 *   console.log(producto.nombre); // "Hamburguesa"
 */
async function getProductoById(id) {
  try {
    // Hacer petición GET a /api/productos/5 (por ejemplo)
    const response = await fetch(`${API_URL}/productos/${id}`);

    if (!response.ok) {
      throw new Error("Producto no encontrado");
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error al obtener producto:", error);
    throw error;
  }
}

/**
 * createProducto(nombre, descripcion, precio, stock, imagen)
 * 
 * FUNCIÓN: Crea un nuevo producto
 * 
 * PARÁMETROS:
 *   - nombre: string REQUERIDO (ej: "Hamburguesa")
 *   - descripcion: string OPCIONAL (ej: "Doble carne")
 *   - precio: número REQUERIDO (ej: 30000)
 *   - stock: número REQUERIDO (ej: 10)
 *   - imagen: string OPCIONAL URL de imagen (ej: "https://...")
 * 
 * PROCESO:
 *   1. POST /api/productos con los datos
 *   2. Backend valida campos requeridos
 *   3. Backend inserta en tabla productos
 *   4. Retorna ID del nuevo producto
 * 
 * RETORNA:
 *   - {message: "Producto creado con éxito", id: 42}
 *   - Lanza error si falla
 * 
 * EJEMPLO DE USO:
 *   try {
 *     const resultado = await createProducto(
 *       "Pizza",
 *       "4 quesos",
 *       45000,
 *       5,
 *       "https://..."
 *     );
 *     console.log("Producto ID:", resultado.id);
 *   } catch(error) {
 *     console.log("Error:", error.message);
 *   }
 */
async function createProducto(nombre, descripcion, precio, stock, imagen) {
  try {
    // POST a /api/productos con los datos
    const response = await fetch(`${API_URL}/productos`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nombre, descripcion, precio, stock, imagen }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Error al crear producto");
    }

    return data;
  } catch (error) {
    console.error("Error al crear producto:", error);
    throw error;
  }
}

/**
 * updateProducto(id, nombre, descripcion, precio, stock, imagen)
 * 
 * FUNCIÓN: Actualiza un producto existente
 * 
 * PARÁMETROS:
 *   - id: número ID del producto
 *   - nombre: string nuevo nombre
 *   - descripcion: string nueva descripción
 *   - precio: número nuevo precio
 *   - stock: número nuevo stock
 *   - imagen: string nueva URL de imagen
 * 
 * PROCESO:
 *   1. PUT /api/productos/:id con los nuevos datos
 *   2. Backend valida y actualiza el producto
 *   3. Campo updated_at se actualiza automáticamente
 * 
 * RETORNA:
 *   - {message: "Producto actualizado con éxito"}
 *   - Lanza error si falla
 * 
 * EJEMPLO DE USO:
 *   try {
 *     await updateProducto(5, "Pizza Premium", "4 quesos", 50000, 3, "...");
 *     console.log("Actualizado!");
 *   } catch(error) {
 *     console.log("Error:", error.message);
 *   }
 */
async function updateProducto(id, nombre, descripcion, precio, stock, imagen) {
  try {
    // PUT a /api/productos/:id con los datos actualizados
    const response = await fetch(`${API_URL}/productos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nombre, descripcion, precio, stock, imagen }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Error al actualizar producto");
    }

    return data;
  } catch (error) {
    console.error("Error al actualizar producto:", error);
    throw error;
  }
}

/**
 * deleteProducto(id)
 * 
 * FUNCIÓN: Elimina un producto (SOLO ADMINISTRADOR)
 * 
 * PARÁMETROS:
 *   - id: número ID del producto a eliminar
 * 
 * VALIDACIONES:
 *   - ⚠️ Solo admin puede eliminar
 *   - Backend valida el rol del usuario
 *   - Si es vendedor, retorna error 403
 * 
 * PROCESO:
 *   1. Obtiene el usuario actual de la sesión
 *   2. DELETE /api/productos/:id con {usuarioRol}
 *   3. Backend valida que sea administrador
 *   4. Si es admin, elimina el producto
 *   5. Si no es admin, rechaza con error
 * 
 * RETORNA:
 *   - {message: "Producto eliminado con éxito"}
 *   - Lanza error 403 si no es admin
 *   - Lanza error si no hay sesión
 * 
 * EJEMPLO DE USO:
 *   try {
 *     // Si eres admin
 *     await deleteProducto(5);
 *     console.log("Producto eliminado!");
 *   } catch(error) {
 *     // Si eres vendedor
 *     console.log(error.message); // "Solo administradores pueden eliminar"
 *   }
 */
async function deleteProducto(id) {
  try {
    // 1. Obtener usuario actual
    const usuario = getUsuarioSesion();

    // 2. Si no hay usuario, error
    if (!usuario) {
      throw new Error("No hay usuario en sesión");
    }

    // 3. DELETE a /api/productos/:id enviando el rol
    const response = await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ usuarioRol: usuario.rol }),
    });

    const data = await response.json();

    // 4. Si falla, lanzar error
    if (!response.ok) {
      throw new Error(data.message || "Error al eliminar producto");
    }

    return data;
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    throw error;
  }
}

/**
 * ====================================================================
 * SECCIÓN 3: FUNCIONES AUXILIARES
 * ====================================================================
 */

/**
 * estaLogueado()
 * 
 * FUNCIÓN: Verifica si hay un usuario logueado
 * 
 * RETORNA:
 *   - true si hay sesión activa
 *   - false si no hay sesión
 * 
 * EJEMPLO DE USO:
 *   if (estaLogueado()) {
 *     console.log("Usuario está autenticado");
 *   } else {
 *     console.log("Usuario no está autenticado");
 *   }
 */
function estaLogueado() {
  return getUsuarioSesion() !== null;
}

/**
 * esAdministrador()
 * 
 * FUNCIÓN: Verifica si el usuario actual es administrador
 * 
 * RETORNA:
 *   - true si rol === "administrador"
 *   - false en otro caso (o si no hay sesión)
 * 
 * EJEMPLO DE USO:
 *   if (esAdministrador()) {
 *     // Mostrar botón eliminar
 *   } else {
 *     // Ocultar botón eliminar
 *   }
 */
function esAdministrador() {
  const usuario = getUsuarioSesion();
  return usuario && usuario.rol === "administrador";
}

/**
 * verificarAutenticacion()
 * 
 * FUNCIÓN: Verifica si hay sesión, si no, redirecciona a login
 * 
 * RETORNA:
 *   - true si hay sesión
 *   - Redirecciona a login.html si no hay
 * 
 * EJEMPLO DE USO:
 *   // Al cargar una página protegida como listado-pro.html
 *   window.addEventListener('load', function() {
 *     verificarAutenticacion();
 *   });
 */
function verificarAutenticacion() {
  if (!estaLogueado()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

/**
 * ====================================================================
 * RESUMEN DE FUNCIONES DISPONIBLES
 * ====================================================================
 * 
 * AUTENTICACIÓN:
 *   - login(usuario, contrasena)
 *   - register(usuario, contrasena, confirmarContrasena)
 *   - getUsuarioSesion()
 *   - logout()
 * 
 * PRODUCTOS:
 *   - getProductos(busqueda)
 *   - getProductoById(id)
 *   - createProducto(...)
 *   - updateProducto(...)
 *   - deleteProducto(id)
 * 
 * UTILIDADES:
 *   - estaLogueado()
 *   - esAdministrador()
 *   - verificarAutenticacion()
 * 
 * URL BASE:
 *   http://localhost:3000/api
 * 
 * ====================================================================
 */
