/**
 * ====================================================================
 * SCRIPT DE REGISTRO - register.html
 * ====================================================================
 * 
 * Este script maneja el formulario de registro:
 * - Captura el evento submit
 * - Valida todos los campos
 * - Verifica que las contraseñas coincidan
 * - Verifica longitud mínima de contraseña
 * - Llama a la función register() de api.js
 * - Muestra mensajes de éxito o error
 * - Redirecciona a login después del registro
 * 
 * ====================================================================
 */

/**
 * Se ejecuta cuando el formulario de registro es enviado
 */
document.getElementById('registerForm').addEventListener('submit', async function(e) {
  // Prevenir que la página se recargue
  e.preventDefault();

  // ====================================================================
  // PASO 1: OBTENER VALORES DEL FORMULARIO
  // ====================================================================
  const usuario = document.getElementById('usuario').value;
  const contrasena = document.getElementById('contrasena').value;
  const confirmarContrasena = document.getElementById('confirmarContrasena').value;
  const btnRegister = document.getElementById('btnRegister');
  const mensajeError = document.getElementById('mensajeError');
  const textoError = document.getElementById('textoError');
  const mensajeExito = document.getElementById('mensajeExito');
  const textoExito = document.getElementById('textoExito');

  // ====================================================================
  // PASO 2: VALIDACIÓN 1 - CAMPOS REQUERIDOS
  // ====================================================================
  if (!usuario || !contrasena || !confirmarContrasena) {
    textoError.textContent = 'Por favor completa todos los campos';
    mensajeError.style.display = 'block';
    mensajeExito.style.display = 'none';
    return;
  }

  // ====================================================================
  // PASO 3: VALIDACIÓN 2 - LAS CONTRASEÑAS COINCIDEN
  // ====================================================================
  if (contrasena !== confirmarContrasena) {
    textoError.textContent = 'Las contraseñas no coinciden';
    mensajeError.style.display = 'block';
    mensajeExito.style.display = 'none';
    return;
  }

  // ====================================================================
  // PASO 4: VALIDACIÓN 3 - CONTRASEÑA MÍNIMO 6 CARACTERES
  // ====================================================================
  // Esto también se valida en el backend, pero es buena práctica hacerlo aquí también
  if (contrasena.length < 6) {
    textoError.textContent = 'La contraseña debe tener al menos 6 caracteres';
    mensajeError.style.display = 'block';
    mensajeExito.style.display = 'none';
    return;
  }

  try {
    // ====================================================================
    // PASO 5: DESABILITAR BOTÓN Y LIMPIAR MENSAJES
    // ====================================================================
    btnRegister.disabled = true;
    btnRegister.textContent = 'Registrando...';
    mensajeError.style.display = 'none';

    // ====================================================================
    // PASO 6: LLAMAR A LA FUNCIÓN register() DE api.js
    // ====================================================================
    // Esta función hace un fetch POST a http://localhost:3000/api/register
    // Envía: {usuario, contrasena, confirmarContrasena, rol: "vendedor"}
    const resultado = await register(usuario, contrasena, confirmarContrasena);
    
    // Si llegamos aquí, el registro fue exitoso
    console.log('Registro exitoso:', resultado);

    // ====================================================================
    // PASO 7: MOSTRAR MENSAJE DE ÉXITO
    // ====================================================================
    textoExito.textContent = `¡Registrado exitosamente! Redirigiendo a login...`;
    mensajeExito.style.display = 'block';

    // ====================================================================
    // PASO 8: REDIRECCIONAR AL LOGIN (DESPUÉS DE 2 SEGUNDOS)
    // ====================================================================
    // setTimeout espera 2 segundos antes de redireccionar
    // Esto le da tiempo al usuario de ver el mensaje de éxito
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 2000);

  } catch (error) {
    // ====================================================================
    // PASO 9: MANEJAR ERRORES
    // ====================================================================
    console.error('Error en registro:', error);
    textoError.textContent = error.message || 'Error al registrarse';
    mensajeError.style.display = 'block';
    mensajeExito.style.display = 'none';

    // Volver a habilitar el botón
    btnRegister.disabled = false;
    btnRegister.textContent = 'Registrarse';
  }
});

/**
 * ====================================================================
 * FLUJO RESUMIDO
 * ====================================================================
 * 
 * Usuario llena:
 *   - usuario
 *   - contraseña
 *   - confirmar contraseña
 *        ↓
 * Click en botón "Registrarse"
 *        ↓
 * VALIDACIONES CLIENTE-LADO:
 *   1. ¿Todos los campos están llenos?
 *      ├─ No → Mostrar error "Completa todos los campos" y DETENER
 *      └─ Sí → Continuar
 *   
 *   2. ¿Las contraseñas coinciden?
 *      ├─ No → Mostrar error "Las contraseñas no coinciden" y DETENER
 *      └─ Sí → Continuar
 *   
 *   3. ¿La contraseña tiene >= 6 caracteres?
 *      ├─ No → Mostrar error "Mínimo 6 caracteres" y DETENER
 *      └─ Sí → Continuar
 *        ↓
 * await register(usuario, contrasena, confirmarContrasena) ← LLAMADA A API
 *        ↓
 *   Backend valida todo nuevamente:
 *     - Campos requeridos
 *     - Contraseñas coinciden
 *     - Contraseña >= 6 caracteres
 *     - Usuario no existe
 *        ↓
 *   ✅ SI TODO ES CORRECTO:
 *     - INSERT INTO roles (usuario, contrasena, rol)
 *     - Rol = "vendedor" (por defecto)
 *     - Retorna {id, usuario, rol}
 *     - localStorage NOT guardado (registro no inicia sesión)
 *     - Mostrar "¡Registrado exitosamente!"
 *     - Después de 2 segundos, redireccionar a login.html
 *        ↓
 *   ❌ SI ALGO FALLA:
 *     - Retorna error con mensaje específico
 *     - Mostrar mensaje de error
 *     - Habilitar botón para reintentar
 * 
 * NOTA: No guardamos sesión porque el usuario debe hacer login
 * después para confirmar que la contraseña sea correcta.
 * 
 * ====================================================================
 */
