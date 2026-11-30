/* =========================================
   CARRITO DE COMPRAS DE PRODUCTOS DENTALES
   CLÍNICA DRA. VALERIA CUÉLLAR
   ========================================= */

// Arreglo global donde se guardan los productos seleccionados por el usuario
let carrito = [];


/* =========================================
   1. CONFIGURACIÓN DE LOS BOTONES DE PRODUCTOS
   ========================================= */

// Seleccionamos ÚNICAMENTE las tarjetas con data-tipo="producto" (los 10 artículos).
// Las tarjetas de servicios (Ortodoncia, Limpieza, etc.) tienen clase "service-card"
// y son puramente informativas, por lo que no interactúan con el carrito.
const tarjetas = document.querySelectorAll('.product-card[data-tipo="producto"]');

// Recorremos cada tarjeta de producto encontrada en el HTML
tarjetas.forEach(function (tarjeta, indice) {

    // 1. Obtener el nombre del producto desde el título <h3>
    const nombre = tarjeta.querySelector(".product-title").textContent.trim();

    // 2. Obtener el texto del precio (ej. "$115 MXN")
    const textoPrecio = tarjeta.querySelector(".current-price").textContent;

    // 3. Convertir el texto del precio a número quitando el signo "$" y "MXN"
    const precio = Number(
        textoPrecio.replace(/[^0-9.]/g, "")
    );

    // 4. Obtener el botón de la tarjeta
    const boton = tarjeta.querySelector(".btn-buy");

    // Guardar un identificador único (0 al 9) dentro del atributo data-producto-id
    boton.dataset.productoId = indice;

    // Función interna para agregar el producto cuando se presiona el botón
    function seleccionarProducto() {

        // Verificar con .some() si el producto ya fue agregado al carrito
        let existe = carrito.some(function (producto) {
            return producto.id === indice;
        });

        // Si ya existe en el carrito, detenemos la función para no duplicarlo
        if (existe) {
            return;
        }

        // Si no existe, lo agregamos con cantidad inicial de 1
        agregarProducto(indice, nombre, precio);
    }

    // Evento al hacer clic con el ratón
    boton.addEventListener("click", seleccionarProducto);

    // Evento de accesibilidad para activar con teclas Enter o Espacio
    boton.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            seleccionarProducto();
        }
    });

});


/* =========================================
   2. FUNCIÓN AGREGAR PRODUCTO AL ARREGLO
   ========================================= */

function agregarProducto(id, nombre, precio) {

    // Creamos un objeto literal con los datos del producto
    let producto = {
        id: id,
        nombre: nombre,
        precio: precio,
        cantidad: 1
    };

    // Guardamos el objeto dentro del arreglo "carrito"
    carrito.push(producto);

    // Actualizamos la tabla y los botones en pantalla
    mostrarCarrito();
}


/* =========================================
   3. MOSTRAR CARRITO Y CALCULAR TOTAL
   ========================================= */

function mostrarCarrito() {

    // Obtenemos el cuerpo <tbody> de la tabla del carrito
    const tabla = document.getElementById("lista-carrito");

    // Limpiamos el contenido anterior antes de volver a dibujarlo
    tabla.innerHTML = "";

    // Variables acumuladoras
    let total = 0;
    let cantidadTotal = 0;

    // Recorremos el arreglo "carrito" producto por producto
    for (let i = 0; i < carrito.length; i++) {

        let producto = carrito[i];

        // Calcular el subtotal (precio * cantidad)
        let subtotal = producto.precio * producto.cantidad;

        // Acumular el total monetario y el número total de artículos
        total = total + subtotal;
        cantidadTotal = cantidadTotal + producto.cantidad;

        // Crear una fila <tr> nueva
        let fila = document.createElement("tr");

        // --- Celda 1: Nombre del producto ---
        let celdaNombre = document.createElement("td");
        celdaNombre.textContent = producto.nombre;

        // --- Celda 2: Precio unitario ---
        let celdaPrecio = document.createElement("td");
        celdaPrecio.textContent = "$" + producto.precio.toFixed(2);

        // --- Celda 3: Controles de cantidad (- 1 +) ---
        let celdaCantidad = document.createElement("td");
        let controles = document.createElement("div");
        controles.className = "controles-cantidad";

        // Botón para disminuir (-)
        let botonMenos = document.createElement("button");
        botonMenos.type = "button";
        botonMenos.textContent = "−";
        botonMenos.className = "btn-cantidad";
        botonMenos.addEventListener("click", function () {
            modificarCantidad(i, -1);
        });

        // Número de cantidad actual
        let numeroCantidad = document.createElement("span");
        numeroCantidad.textContent = producto.cantidad;
        numeroCantidad.className = "numero-cantidad";

        // Botón para aumentar (+)
        let botonMas = document.createElement("button");
        botonMas.type = "button";
        botonMas.textContent = "+";
        botonMas.className = "btn-cantidad";
        botonMas.addEventListener("click", function () {
            modificarCantidad(i, 1);
        });

        // Insertar botones y número dentro del contenedor
        controles.appendChild(botonMenos);
        controles.appendChild(numeroCantidad);
        controles.appendChild(botonMas);
        celdaCantidad.appendChild(controles);

        // --- Celda 4: Subtotal ---
        let celdaSubtotal = document.createElement("td");
        celdaSubtotal.textContent = "$" + subtotal.toFixed(2);

        // --- Celda 5: Botón Eliminar ---
        let celdaAccion = document.createElement("td");
        let botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "btn-eliminar";
        botonEliminar.addEventListener("click", function () {
            eliminarProducto(i);
        });
        celdaAccion.appendChild(botonEliminar);

        // Agregar todas las celdas a la fila
        fila.appendChild(celdaNombre);
        fila.appendChild(celdaPrecio);
        fila.appendChild(celdaCantidad);
        fila.appendChild(celdaSubtotal);
        fila.appendChild(celdaAccion);

        // Agregar la fila completa a la tabla
        tabla.appendChild(fila);
    }

    // Mostrar mensaje si el carrito está vacío
    if (carrito.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="5">
                    No hay productos agregados.
                </td>
            </tr>
        `;
    }

    // Mostrar el total de la compra formateado a 2 decimales
    document.getElementById("total-compra").textContent =
        "$" + total.toFixed(2) + " MXN";

    // Actualizar contador numérico en el menú superior
    document.getElementById("contador-carrito").textContent =
        cantidadTotal;


    /* =====================================
       ACTUALIZAR COLOR DE LOS BOTONES
       (Azul normal <-> Verde "✓ Agregado")
       ===================================== */
    document.querySelectorAll('.product-card[data-tipo="producto"] .btn-buy')
        .forEach(function (boton) {

            // Obtener identificador del producto desde el atributo data
            let id = Number(boton.dataset.productoId);

            // Verificar si este producto sigue dentro del arreglo "carrito"
            let agregado = carrito.some(function (producto) {
                return producto.id === id;
            });

            if (agregado) {
                // Cambiar botón a verde y texto a "✓ Agregado"
                boton.classList.add("producto-agregado");
                boton.textContent = "✓ Agregado";
                boton.setAttribute("aria-disabled", "true");
            } else {
                // Regresar botón al azul original
                boton.classList.remove("producto-agregado");
                boton.textContent = "Agregar al carrito";
                boton.removeAttribute("aria-disabled");
            }

        });
}


/* =========================================
   4. ELIMINAR PRODUCTO DEL CARRITO
   ========================================= */

function eliminarProducto(indice) {
    // splice(indice, 1) elimina 1 elemento en la posición indicada
    carrito.splice(indice, 1);
    mostrarCarrito();
}


/* =========================================
   5. MODIFICAR CANTIDAD (+1 o -1)
   ========================================= */

function modificarCantidad(indice, cambio) {

    let producto = carrito[indice];
    producto.cantidad = producto.cantidad + cambio;

    // Si la cantidad baja a 0, eliminamos el producto de la lista
    if (producto.cantidad <= 0) {
        carrito.splice(indice, 1);
    }

    mostrarCarrito();
}


/* =========================================
   6. VACIAR CARRITO COMPLETO
   ========================================= */

function vaciarCarrito() {
    carrito = [];
    mostrarCarrito();
}


/* =========================================
   7. FINALIZAR COMPRA (RESUMEN)
   ========================================= */

function finalizarCompra() {

    // Validar que haya al menos un producto seleccionado
    if (carrito.length === 0) {
        alert("El carrito está vacío.");
        return;
    }

    let total = 0;
    let resumen = "RESUMEN DE COMPRA\n\n";

    // Recorrer los productos para construir el texto del resumen
    for (let i = 0; i < carrito.length; i++) {

        let producto = carrito[i];
        let subtotal = producto.precio * producto.cantidad;
        total = total + subtotal;

        resumen += producto.nombre +
                   "\nCantidad: " + producto.cantidad +
                   "\nSubtotal: $" + subtotal.toFixed(2) +
                   "\n\n";
    }

    resumen += "TOTAL: $" + total.toFixed(2) + " MXN";
    resumen += "\n\nEsta es una cotización demostrativa.";

    // Mostrar resumen en ventana emergente y limpiar carrito
    alert(resumen);
    vaciarCarrito();
}


/* =========================================
   8. EVENTOS DE LOS BOTONES DEL CARRITO
   ========================================= */

document.getElementById("btn-vaciar")
    .addEventListener("click", vaciarCarrito);

document.getElementById("btn-finalizar")
    .addEventListener("click", finalizarCompra);