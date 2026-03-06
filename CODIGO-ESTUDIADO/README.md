# 📚 CARPETA DE CÓDIGO PARA ESTUDIAR

Esta carpeta contiene **TODOS los archivos JavaScript de tu proyecto** con **comentarios extensos y explicaciones detalladas** para que puedas estudiar y entender cómo funcionan.

> **IMPORTANTE**: Estos archivos son **SOLO para estudio**. No están conectados al sistema en ejecución. Son copias comentadas del código real para que entiendas cada línea.

---

## 📁 Archivos en esta carpeta

### 1. **1-api.js** (380 líneas)
**El corazón del proyecto** - Todas las comunicaciones con el backend

```
Lo que contiene:
├─ SECCIÓN 1: AUTENTICACIÓN
│  ├─ login(usuario, contraseña)
│  ├─ register(usuario, contraseña, confirmar_contraseña)
│  ├─ getUsuarioSesion()
│  └─ logout()
│
├─ SECCIÓN 2: CRUD DE PRODUCTOS
│  ├─ getProductos(busqueda)
│  ├─ getProductoById(id)
│  ├─ createProducto(...)
│  ├─ updateProducto(...)
│  └─ deleteProducto(id)
│
└─ SECCIÓN 3: UTILIDADES
   ├─ estaLogueado()
   ├─ esAdministrador()
   └─ verificarAutenticacion()
```

**📖 Lee este primero** - es la base de todo

**Conceptos a aprender:**
- Cómo se estructura un servicio de API
- Uso de localStorage para sesiones
- Cómo manejar errores en fetch()
- Validaciones en cliente

---

### 2. **2-login-script.js** (70 líneas)
**La página de login** - Cómo autenticarse

```
Lo que contiene:
- Validación del formulario
- Llamada a login() de api.js
- Manejo de errores
- Redirección a dashboard
```

**Flujo:**
```
Usuario escribe usuario/contraseña
    ↓
Click en "Ingresar"
    ↓
login() valida que no esté vacío
    ↓
await fetch POST /api/auth/login
    ↓
Si error → mostrar mensaje
Si éxito → guardar en localStorage → ir a index.html
```

**Conceptos a aprender:**
- Event listeners en formularios
- try-catch en async/await
- Cómo validar antes de enviar
- Redirecciones con window.location

---

### 3. **3-register-script.js** (120 líneas)
**La página de registro** - Cómo crear usuario nuevo

```
Lo que contiene:
- 9 validaciones diferentes
- Confirmación de contraseña
- Verificación de longitud
- Llamada a register() de api.js
```

**Validaciones:**
1. ✅ Campos no vacíos
2. ✅ Contraseña >= 6 caracteres
3. ✅ Contraseña y confirmación coinciden
4. ✅ Usuario único (validado en backend)
5. ✅ Error handling completo

**Conceptos a aprender:**
- Validaciones en cliente (UX)
- Validaciones en servidor (seguridad)
- Cómo mostrar errores específicos
- Sanitización de inputs

---

### 4. **4-listado-productos-script.js** (300 líneas)
**La página principal** - Listar, buscar, editar, eliminar

```
Lo que contiene:
├─ cargarProductos() → Obtiene todos los productos
├─ mostrarProductos() → Renderiza la tabla HTML
├─ buscarProductos() → Filtra por nombre/descripción
├─ resetBusqueda() → Limpia filtro
├─ editarProducto(id) → Abre editor
├─ eliminarProducto(id) → Borra con confirmación
└─ cerrarSesion() → Logout
```

**Flujo principal:**
```
Página carga
    ↓
verificarAutenticacion() ← ¿Estoy logueado?
    ├─ No → Ir a login.html
    └─ Sí → Continuar
    ↓
cargarProductos()
    ↓
mostrarProductos() ← Renderiza tabla con datos
    ↓
Si usuario es ADMIN:
    └─ Mostrar botón "Eliminar"
Si usuario es VENDEDOR:
    └─ Ocultar botón "Eliminar"
```

**Eventos del usuario:**
- Escribe en buscador → buscarProductos()
- Click "Editar" → editarProducto(id)
- Click "Eliminar" → confirmar → eliminarProducto(id)
- Click "Cerrar sesión" → cerrarSesion()

**Conceptos a aprender:**
- Cómo renderizar datos en una tabla
- Búsqueda y filtrado en tiempo real
- Roles y permisos en frontend
- Confirmación antes de acciones destructivas
- Tabla HTML dinámica con innerHTML

---

### 5. **5-crear-editar-script.js** (250 líneas)
**El formulario de productos** - Crear o editar

```
Lo que contiene:
- Detección: ¿Es crear o editar?
- cargarProducto() para edición
- actualizarPreview() en tiempo real
- Validaciones
- Llamadas a createProducto() o updateProducto()
```

**Concepto clave: PARÁMETROS EN LA URL**
```
crear-pro.html                    → Modo CREAR
crear-pro.html?id=5              → Modo EDITAR (cargar producto #5)
```

**Flujo de creación:**
```
Usuario va a crear-pro.html
    ↓
No hay ?id= en URL
    ↓
Formulario vacío
    ↓
Usuario completa campos
    ↓
Preview se actualiza en tiempo real
    ↓
Click "Guardar Producto"
    ↓
await createProducto(...)
    ↓
✅ Éxito → redirigir a listado-pro.html
```

**Flujo de edición:**
```
Usuario hace click "Editar" en listado
    ↓
Redirige a crear-pro.html?id=5
    ↓
cargarProducto(5) carga datos del backend
    ↓
Formulario se llena con datos
    ↓
Usuario modifica campos
    ↓
Preview se actualiza
    ↓
Click "Actualizar Producto"
    ↓
await updateProducto(5, ...)
    ↓
✅ Éxito → redirigir a listado-pro.html
```

**Conceptos a aprender:**
- URLSearchParams para leer parámetros
- Formularios adaptativos (mismo para crear/editar)
- Preview en tiempo real
- Desabilitar botón mientras procesa

---

## 🎓 ORDEN RECOMENDADO DE LECTURA

### Para entender cómo funciona TODO:

```
1️⃣  Empieza aquí: 1-api.js
    └─ Lee SECCIÓN 1 (Autenticación) primero
    └─ Entiende cómo se comunica con el backend
    └─ Mira qué datos devuelve cada función

2️⃣  Luego: 2-login-script.js
    └─ Ve cómo se usa login() de api.js
    └─ Entiende el flujo de autenticación
    └─ Mira cómo se guarda en localStorage

3️⃣  Después: 3-register-script.js
    └─ Ve cómo se usa register() de api.js
    └─ Entiende las validaciones
    └─ Compara con login.js

4️⃣  Luego: 4-listado-productos-script.js
    └─ Lee SECCIÓN 1 (cargarProductos)
    └─ Entiende cómo se obtienen datos
    └─ Lee SECCIÓN 2 (mostrarProductos)
    └─ Entiende cómo renderizar HTML

5️⃣  Finalmente: 5-crear-editar-script.js
    └─ Entiende cómo se crea y edita
    └─ Mira cómo se usa updateProducto y createProducto
    └─ Comprende el concepto de URL parámetros

6️⃣  Vuelve a 1-api.js
    └─ Lee SECCIÓN 2 (CRUD) y SECCIÓN 3 (Utilidades)
    └─ Ahora entenderás todo en contexto
```

---

## 🔍 REFERENCIA RÁPIDA - FUNCIONES PRINCIPALES

### Autenticación (api.js)
```javascript
// Login
const usuario = await login('admin', 'admin12345');
// Retorna: {id: 1, usuario: "admin", rol: "administrador"}

// Register
const resultado = await register('nuevo', '123456', '123456');
// Retorna: {id: 2, usuario: "nuevo", rol: "vendedor"}

// Verificar si está logueado
if (estaLogueado()) { /* ... */ }

// Verificar si es admin
if (esAdministrador()) { /* ... */ }

// Logout
logout();
```

### Productos (api.js)
```javascript
// Obtener todos
const productos = await getProductos();

// Obtener uno
const producto = await getProductoById(5);

// Buscar
const resultados = await getProductos('iphone');

// Crear
const nuevo = await createProducto(
  'Nombre',
  'Descripción',
  9999,
  10,
  'https://...'
);

// Actualizar
const actualizado = await updateProducto(
  5,
  'Nuevo nombre',
  'Nueva desc',
  9999,
  20,
  'https://...'
);

// Eliminar
const eliminado = await deleteProducto(5);
```

---

## 🛠️ CÓMO CONECTAR ESTO AL PROYECTO REAL

Si quieres ver dónde está este código en tu proyecto:

```
BACKEND_TIENDA_NODE_MYSQL/
├─ server.js ← El servidor Node.js que corre en puerto 3000
├─ src/
│  ├─ controllers/ ← Lógica de autenticación y productos
│  └─ routes/ ← Los endpoints API
│
frontend-apicrud/
├─ js/api.js ← El archivo 1-api.js que aquí estudiamos
├─ login.html ← Usa el script de 2-login-script.js
├─ register.html ← Usa el script de 3-register-script.js
├─ listado-pro.html ← Usa el script de 4-listado-productos-script.js
└─ crear-pro.html ← Usa el script de 5-crear-editar-script.js
```

**Los archivos REALES en tu proyecto** tienen el mismo código, pero **sin comentarios** (porque es código en producción).

**ESTOS archivos aquí** tienen el **MISMO código + comentarios** para que aprendas.

---

## 💡 CONCEPTOS CLAVE A ENTENDER

### 1. Async/Await
Todos los scripts usan `async` para esperar respuestas del servidor:
```javascript
async function miFunc() {
  const datos = await api.obtenerDatos(); // Espera a que llegue
  console.log(datos); // Aquí ya tenemos los datos
}
```

### 2. localStorage
Se usa para guardar la sesión:
```javascript
localStorage.setItem('usuario', JSON.stringify(usuario));
const usuario = JSON.parse(localStorage.getItem('usuario'));
localStorage.clear(); // Logout
```

### 3. Event Listeners
Cada script agrega "escuchadores" a elementos del HTML:
```javascript
document.getElementById('botón').addEventListener('click', () => {
  // Se ejecuta cuando hacen click
});
```

### 4. Validaciones
Se hacen en DOS lugares:
- **Frontend**: Para mejorar la experiencia (feedback rápido)
- **Backend**: Para seguridad (un usuario malintencionado podría saltarse frontend)

### 5. Roles y Permisos
- **Administrador**: Puede hacer TODO (crear, editar, eliminar)
- **Vendedor**: Solo puede crear y editar, NO eliminar
- Se valida en backend (seguridad) y frontend (UX)

---

## 🎯 RESUMEN EJECUTIVO

| Archivo | Líneas | Propósito | Aprenderás |
|---------|--------|-----------|-----------|
| 1-api.js | 380 | Central de comunicación | Estructura de servicios API |
| 2-login-script.js | 70 | Autenticación | Validaciones y sesiones |
| 3-register-script.js | 120 | Registro de usuarios | Validaciones complejas |
| 4-listado-productos-script.js | 300 | CRUD principal | Renderizar datos, buscar |
| 5-crear-editar-script.js | 250 | Crear/Editar productos | Formularios adaptativos |

**Total**: ~1,120 líneas de código completamente comentadas

---

## ✨ BONUS - DIAGRAMA COMPLETO

```
┌─────────────────────────────────────────────────────┐
│           FLUJO COMPLETO DEL PROYECTO               │
└─────────────────────────────────────────────────────┘

USUARIO NUEVO:
  registro.html (3-register-script.js)
       ↓
  register() en api.js (1-api.js)
       ↓
  POST /api/auth/register en backend
       ↓
  Crear usuario en BD
       ↓
  ✅ Ir a login.html

USUARIO EXISTENTE:
  login.html (2-login-script.js)
       ↓
  login() en api.js
       ↓
  POST /api/auth/login en backend
       ↓
  Verificar credenciales en BD
       ↓
  Guardar en localStorage
       ↓
  ✅ Ir a listado-pro.html (4-listado-productos-script.js)

EN LISTADO DE PRODUCTOS:
  ├─ cargarProductos() → GET /api/productos
  ├─ buscarProductos() → GET /api/productos?busqueda=...
  ├─ Click Editar → ir a crear-pro.html?id=5
  ├─ Click Eliminar → DELETE /api/productos/5 (solo admin)
  └─ Click Cerrar sesión → logout() → ir a login.html

EN CREAR/EDITAR:
  ├─ Si ?id=5 → getProductoById(5) → Llenar formulario
  ├─ Si sin parámetro → Formulario vacío
  ├─ Preview en tiempo real
  └─ Submit → createProducto() o updateProducto()
       ↓
  ✅ Ir a listado-pro.html
```

---

## 🎓 ¡AHORA QUÉ?

1. **Lee los archivos en orden** (empieza con 1-api.js)
2. **Entiende cada función** (lee los comentarios)
3. **Comprende el flujo** (sigue los diagramas)
4. **Practica**: Modifica el código localmente y ve qué pasa
5. **Experimenta**: Agrega comentarios propios, refactoriza, mejora

---

## 📝 Notas finales

- **Estos archivos NO se modifican a sí mismos** - son solo para lectura
- **El código está en tu proyecto real** - esto es una copia educativa
- **Cada línea tiene explicación** - aprenderás línea por línea
- **Los conceptos son universales** - se aplican a otros proyectos

---

¡Que disfrutes estudiando! 🚀
