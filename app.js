
import { createClient } from
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// ==================================
// CONFIGURACIÓN DE SUPABASE
// ==================================

const SUPABASE_URL = "PEGA_AQUI_TU_URL";
const SUPABASE_KEY = "PEGA_AQUI_TU_CLAVE_PUBLICA";

const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// ==================================
// ELEMENTOS DEL HTML
// ==================================

const formulario = document.getElementById("formulario");
const lista = document.getElementById("listaProductos");

const nombre = document.getElementById("nombre");
const categoria = document.getElementById("categoria");
const precio = document.getElementById("precio");
const cantidad = document.getElementById("cantidad");

const botonGuardar = formulario.querySelector(
    'button[type="submit"]'
);

// ==================================
// MOSTRAR MENSAJES
// ==================================

function mostrarMensaje(mensaje, tipo = "info") {
    let notificacion = document.getElementById("notificacion");

    if (!notificacion) {
        notificacion = document.createElement("p");
        notificacion.id = "notificacion";
        notificacion.setAttribute("role", "status");
        formulario.prepend(notificacion);
    }

    notificacion.textContent = mensaje;
    notificacion.className = `mensaje ${tipo}`;
}

// ==================================
// CONSULTAR PRODUCTOS
// ==================================

async function mostrarProductos() {

    lista.innerHTML = `
        <tr>
            <td colspan="5">Cargando productos...</td>
        </tr>
    `;

    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .order("id", { ascending: true });

    if (error) {
        console.error("Error:", error);

        lista.innerHTML = `
            <tr>
                <td colspan="5">
                    No se pudieron cargar los productos.
                </td>
            </tr>
        `;

        mostrarMensaje(
            "Error al consultar el inventario.",
            "error"
        );

        return;
    }

    lista.innerHTML = "";

    if (data.length === 0) {
        lista.innerHTML = `
            <tr>
                <td colspan="5">
                    No hay productos registrados.
                </td>
            </tr>
        `;
        return;
    }

    data.forEach(producto => {

        const fila = document.createElement("tr");

        const valores = [
            producto.nombre,
            producto.categoria,
            "$" + Number(producto.precio).toFixed(2),
            producto.cantidad
        ];

        valores.forEach(valor => {
            const celda = document.createElement("td");

            celda.textContent = valor;

            fila.appendChild(celda);
        });

        // Columna de acciones
        const celdaAccion = document.createElement("td");

        const botonEliminar = document.createElement("button");

        botonEliminar.textContent = "Eliminar";
        botonEliminar.className = "eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarProducto(producto.id, botonEliminar);
        });

        celdaAccion.appendChild(botonEliminar);
        fila.appendChild(celdaAccion);

        lista.appendChild(fila);
    });
}

// ==================================
// REGISTRAR PRODUCTOS
// ==================================

formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    const nuevoProducto = {
        nombre: nombre.value.trim(),
        categoria: categoria.value.trim(),
        precio: Number(precio.value),
        cantidad: Number(cantidad.value)
    };

    // Validaciones
    if (
        !nuevoProducto.nombre ||
        !nuevoProducto.categoria
    ) {
        mostrarMensaje(
            "Completa todos los campos.",
            "error"
        );
        return;
    }

    if (
        !Number.isFinite(nuevoProducto.precio) ||
        nuevoProducto.precio < 0
    ) {
        mostrarMensaje(
            "Ingresa un precio válido.",
            "error"
        );
        return;
    }

    if (
        !Number.isInteger(nuevoProducto.cantidad) ||
        nuevoProducto.cantidad < 0
    ) {
        mostrarMensaje(
            "Ingresa una cantidad válida.",
            "error"
        );
        return;
    }

    botonGuardar.disabled = true;
    botonGuardar.textContent = "Guardando...";

    const { error } = await supabase
        .from("productos")
        .insert([nuevoProducto]);

    botonGuardar.disabled = false;
    botonGuardar.textContent = "Guardar producto";

    if (error) {
        console.error("Error al guardar:", error);

        mostrarMensaje(
            "No se pudo guardar el producto.",
            "error"
        );

        return;
    }

    formulario.reset();

    mostrarMensaje(
        "¡Producto registrado correctamente!",
        "exito"
    );

    await mostrarProductos();
});

// ==================================
// ELIMINAR PRODUCTOS
// ==================================

async function eliminarProducto(id, boton) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmar) return;

    boton.disabled = true;
    boton.textContent = "Eliminando...";

    const { error } = await supabase
        .from("productos")
        .delete()
        .eq("id", id);

    if (error) {
        console.error("Error al eliminar:", error);

        mostrarMensaje(
            "No se pudo eliminar el producto.",
            "error"
        );

        await mostrarProductos();
        return;
    }

    mostrarMensaje(
        "Producto eliminado correctamente.",
        "exito"
    );

    await mostrarProductos();
}

// ==================================
// INICIAR APLICACIÓN
// ==================================

mostrarProductos();
