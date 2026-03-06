/**
 * ====================================================================
 * SCRIPT DE LOGIN - login.html
 * ====================================================================
 * 
 * Este script maneja el formulario de login:
 * - Captura el evento submit del formulario
 * - Valida campos
 * - Llama a la función login() de api.js
 * - Maneja respuestas de éxito y error
 * - Redirecciona al dashboard
 * 
 * ====================================================================
 */

/**
 * Se ejecuta cuando el DOM está completamente cargado
 * 
 * En este caso, agregamos un evento al formulario de login
 */
document.getElementById('loginForm').addEventListener('submit', async function(e) {
  // e.preventDefault() evita que el formulario se envíe normalmente (recarga de página)
  e.preventDefault();

  // ====================================================================
  // PASO 1: OBTENER VALORES DEL FORMULARIO
  // ====================================================================
  const usuario = document.getElementById('usuario').value;
  const contrasena = document.getElementById('contrasena').value;
  const btnLogin = document.getElementById('btnLogin');
  const mensajeError = document.getElementById('mensajeError');
  const textoError = document.getElementById('textoError');

  // ====================================================================
  // PASO 2: VALIDAR QUE LOS CAMPOS NO ESTÉN VACÍOS
  // ====================================================================
  // Esta es una validación CLIENTE-LADO (también hay en el backend)
  if (!usuario || !contrasena) {
    // Mostrar mensaje de error
    textoError.textContent = 'Por favor completa todos los campos';
    mensajeError.style.display = 'block';
    return; // Detener la ejecución si falta algo
  }

  try {
    // ====================================================================
    // PASO 3: DESABILITAR BOTÓN Y MOSTRAR ESTADO
    // ====================================================================
    btnLogin.disabled = true;
    btnLogin.textContent = 'Iniciando sesión...';

    // ====================================================================
    // PASO 4: LLAMAR A LA FUNCIÓN login() DE api.js
    // ====================================================================
    // Esta función hace un fetch POST a http://localhost:3000/api/login
    const resultado = await login(usuario, contrasena);
    
    // Si llegamos aquí, el login fue exitoso
    // resultado contiene: {id, usuario, rol}
    console.log('Login exitoso:', resultado);

    // ====================================================================
    // PASO 5: REDIRECCIONAR AL DASHBOARD
    // ====================================================================
    // window.location.href cambia la URL del navegador
    window.location.href = 'index.html';

  } catch (error) {
    // ====================================================================
    // PASO 6: MANEJAR ERRORES
    // ====================================================================
    // Si hay error, mostrar mensaje
    console.error('Error en login:', error);
    textoError.textContent = error.message || 'Error al iniciar sesión';
    mensajeError.style.display = 'block';

    // Volver a habilitar el botón para que el usuario pueda reintentar
    btnLogin.disabled = false;
    btnLogin.textContent = 'Login';
  }
});

/**
 * ====================================================================
 * FLUJO RESUMIDO
 * ====================================================================
 * 
 * Usuario llena usuario y contraseña
 *        ↓
 * Click en botón "Login"
 *        ↓
 * Se ejecuta listener 'submit' del formulario
 *        ↓
 * Obtener valores: usuario, contrasena
 *        ↓
 * Validar que no estén vacíos (si falta algo, mostrar error y DETENER)
 *        ↓
 * Deshabilitar botón (para evitar clicks múltiples)
 *        ↓
 * await login(usuario, contrasena)  ← LLAMADA A API
 *        ↓
 *   Backend valida en BD
 *        ├─ ✅ Encontrado → Retorna {id, usuario, rol}
 *        │                → Guardado en localStorage
 *        │                → Redirecciona a index.html
 *        │
 *        └─ ❌ No encontrado → Retorna error 401
 *                           → Mostrar mensaje de error
 *                           → Habilitar botón para reintentar
 * 
 * ====================================================================
 */
