---
sessionId: session-261116-131737-8iqm
---

# Task 6: Requirements

### Overview
Implementar el método `mostrarFotografias()` en la clase `Carrusel` del archivo `js/carrusel.js` para mostrar la primera de las 5 imágenes obtenidas del servicio web de Flickr en el documento `index.html`.

### Functional Requirements
- El método `mostrarFotografias()` debe crear un elemento `<article>` que contenga:
  - Un encabezado `<h2>` con el texto "Instantáneas de LaVuelta".
  - Un elemento `<img>` con la primera imagen obtenida del servicio web.
- El artículo debe insertarse en el documento `index.html` (en el elemento `<main>`).
- Se deben usar métodos de jQuery para crear y manipular los elementos DOM.
- El flujo será: `procesarJSONFotografias` almacena las URLs → `mostrarFotografias()` crea el artículo con la primera imagen.

### Scope
- **In Scope**: Modificar `carrusel.js` para almacenar URLs y crear `mostrarFotografias()` con jQuery.
- **Out of Scope**: Modificar `index.html` directamente, modificar otros archivos JavaScript.

# Task 6: Technical Design

### Current Implementation
- `js/carrusel.js` contiene la clase `Carrusel` con:
  - `getFotografias()`: obtiene imágenes de Flickr API.
  - `procesarJSONFotografias(data)`: procesa el JSON y llama a `insertarImagen()` para cada imagen.
  - `mostrarFotografias()`: método vacío por implementar.
  - `insertarImagen(imgSrc)`: crea un `<img>` con DOM vanilla y lo añade a `#carrusel`.
- `index.html` ya incluye jQuery (versión 4.0.0).

### Key Decisions
- `procesarJSONFotografias` almacenará las URLs en un array `imagenes` en lugar de insertarlas directamente.
- `mostrarFotografias()` se llamará después de `procesarJSONFotografias` en el `.done()` de `getFotografias()`.
- Se usarán métodos de jQuery (`$()`, `.append()`, `.html()`) para crear los elementos, siguiendo la guía de la tarea.

### Proposed Changes
1. **Añadir propiedad `imagenes`** a la clase `Carrusel` para almacenar las URLs procesadas.
2. **Modificar `procesarJSONFotografias`**: guardar las URLs en `this.imagenes` en lugar de llamar a `insertarImagen()`.
3. **Implementar `mostrarFotografias()`**:
   - Crear `<article>` con jQuery.
   - Añadir `<h2>Instantáneas de LaVuelta</h2>`.
   - Crear `<img>` con la primera URL de `this.imagenes`.
   - Insertar el artículo en `<main>`.
4. **Conectar el flujo**: llamar a `mostrarFotografias()` después de `procesarJSONFotografias` en `getFotografias()`.

### File Structure
- **Modified**: `js/carrusel.js`

# Task 6: Testing

### Validation Approach
Verificar que al cargar `index.html` y ejecutar el carrusel, se muestra correctamente el artículo con la primera imagen.

### Key Scenarios
- Al llamar a `getFotografias()`, se obtienen las imágenes de Flickr.
- `procesarJSONFotografias` almacena las URLs en el array `imagenes`.
- `mostrarFotografias()` crea el artículo con el encabezado y la primera imagen.
- El artículo aparece en `<main>` de `index.html`.

### Edge Cases
- Si no hay imágenes en la respuesta JSON, no se debe crear el artículo.
- Si el array `imagenes` está vacío, `mostrarFotografias()` no debe fallar.

# Task 6: Delivery Steps

### ✓ Step 1: Modificar procesarJSONFotografias para almacenar URLs
Actualizar el método `procesarJSONFotografias` en `carrusel.js` para almacenar las URLs de las imágenes en un array en lugar de insertarlas directamente.
- Añadir una propiedad `imagenes` (array) a la clase `Carrusel` para almacenar las URLs.
- Modificar `procesarJSONFotografias` para guardar las URLs procesadas en `this.imagenes` en lugar de llamar a `insertarImagen()`.
- Mantener la lógica de reemplazar `_m.` por `_z.` en las URLs.

### ✓ Step 2: Implementar mostrarFotografias con jQuery
Crear el método `mostrarFotografias()` en `carrusel.js` que muestre la primera imagen dentro de un artículo con jQuery.
- Usar jQuery para crear un elemento `<article>`.
- Añadir un `<h2>` con el texto "Instantáneas de LaVuelta" dentro del artículo.
- Crear un elemento `<img>` con la primera URL del array `this.imagenes` y añadirlo al artículo.
- Insertar el artículo en el elemento `<main>` del documento `index.html`.
- Conectar `mostrarFotografias()` para que se llame después de `procesarJSONFotografias` (en el `.done()` de `getFotografias()`).

---

## Task 7: Añadir el cambio de imagen con un temporizador

### Requirements

#### Overview
Crear el método `cambiarFotografia()` en la clase `Carrusel` que modifique la fotografía mostrada cada 3 segundos, usando `setInterval` y `bind()` para mantener el contexto.

#### Functional Requirements
- El método `cambiarFotografia()` debe cambiar la imagen que se muestra en pantalla.
- Se debe usar `setInterval` dentro de `mostrarFotografias()` para programar la ejecución de `cambiarFotografia()` cada 3 segundos.
- Usar `bind()` para no perder el contexto de ejecución (`this`).
- Usar las variables `actual` y `maximo` para avanzar por las fotos.
- Cuando se llegue a la quinta foto, volver a empezar con la primera.

#### Scope
- **In Scope**: Modificar `carrusel.js` para añadir `cambiarFotografia()` y actualizar `mostrarFotografias()`.
- **Out of Scope**: Modificar otros archivos.

### Technical Design

#### Current Implementation
- `js/carrusel.js` tiene:
  - `actual = 0`: índice de la imagen actual.
  - `maximo = 4`: número máximo de imágenes (5 imágenes, índices 0-4).
  - `imagenes = []`: array con URLs de imágenes.
  - `mostrarFotografias()`: muestra la primera imagen en un artículo.

#### Key Decisions
- `setInterval` se llamará al final de `mostrarFotografias()`.
- `cambiarFotografia()` usará `this.actual` para determinar qué imagen mostrar.
- Cuando `this.actual` llegue a `this.maximo`, se reseteará a 0.
- Se usará jQuery para modificar el atributo `src` del elemento `<img>` existente.

#### Proposed Changes
1. **Crear `cambiarFotografia()`**:
   - Incrementar `this.actual`.
   - Si `this.actual > this.maximo`, resetear a 0.
   - Modificar el `src` del `<img>` en el artículo usando jQuery.
2. **Actualizar `mostrarFotografias()`**:
   - Añadir `setInterval` que llame a `this.cambiarFotografia.bind(this)` cada 3000ms.

#### File Structure
- **Modified**: `js/carrusel.js`

### Testing

#### Validation Approach
Verificar que la imagen cambia automáticamente cada 3 segundos y que el ciclo se repite.

#### Key Scenarios
- Al cargar la página, se muestra la primera imagen.
- Cada 3 segundos, la imagen cambia a la siguiente.
- Al llegar a la quinta imagen, vuelve a la primera.

#### Edge Cases
- Si hay menos de 2 imágenes, no debe haber errores.
- El temporizador no debe causar memory leaks.

### Delivery Steps

### ✓ Step 1: Implementar cambiarFotografia()
Crear el método que cambia la imagen actual usando las variables `actual` y `maximo`.
- Incrementar `this.actual` y resetear a 0 cuando supere `this.maximo`.
- Usar jQuery para modificar el atributo `src` del elemento `<img>` en el artículo.

### ✓ Step 2: Añadir setInterval en mostrarFotografias()
Programar el cambio de imagen cada 3 segundos.
- Al final de `mostrarFotografias()`, añadir `setInterval` con `this.cambiarFotografia.bind(this)`.
- Configurar el intervalo a 3000ms (3 segundos).