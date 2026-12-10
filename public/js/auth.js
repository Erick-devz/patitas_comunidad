const API_URL = "https://TU-URL-DE-RAILWAY.up.railway.app";

let todosLosPerritos = [];
let usuarioActual = null;

// Obtener datos de la sesión para agilizar la solicitud
async function obtenerDatosUsuario() {
    try {
        const res = await fetch(`${API_URL}/api/usuario-actual`, {
            credentials: "include"
        });
        const data = await res.json();
        if (data.logueado) {
            usuarioActual = data.usuario;
        }
    } catch (error) {
        console.error("No se pudo obtener el usuario actual:", error);
    }
}

// Renderizar las tarjetas filtradas
function mostrarPerritos(lista) {
    const listaPerritos = document.getElementById("listaPerritos");
    if (!listaPerritos) return;
    listaPerritos.textContent = "";

    if (lista.length === 0) {
        listaPerritos.textContent = "No se encontraron perritos que coincidan con tu búsqueda.";
        return;
    }

    lista.forEach(function (perrito) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-perrito";

        const foto = document.createElement("img");
        foto.src = perrito.foto;
        foto.alt = "Foto de " + perrito.nombre;
        foto.loading = "lazy";

        const informacion = document.createElement("div");
        informacion.className = "info-perrito";

        const nombre = document.createElement("h3");
        nombre.textContent = perrito.nombre;

        const edad = document.createElement("p");
        edad.textContent = "Edad: " + perrito.edad;

        const descripcion = document.createElement("p");
        descripcion.textContent = perrito.descripcion;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Me interesa conocerlo";

        boton.addEventListener("click", async function () {
            const nombreDefault = usuarioActual ? usuarioActual.nombre : "";
            const correoDefault = usuarioActual ? usuarioActual.correo : "";

            const nombrePersona = prompt("¿Cuál es tu nombre?", nombreDefault);
            if (nombrePersona === null) return;
            if (nombrePersona.trim().length < 3) {
                alert("El nombre debe tener al menos 3 caracteres.");
                return;
            }

            const telefono = prompt("Escribe tu teléfono (10 dígitos):");
            if (telefono === null) return;
            if (!/^[0-9+\-\s]{7,20}$/.test(telefono.trim())) {
                alert("El teléfono no es válido.");
                return;
            }

            const correo = prompt("Escribe tu correo:", correoDefault);
            if (correo === null) return;
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
                alert("El correo no es válido.");
                return;
            }

            const mensaje = prompt("¿Por qué te interesa adoptar a " + perrito.nombre + "?");
            if (mensaje === null) return;
            if (mensaje.trim().length < 5) {
                alert("El mensaje debe tener al menos 5 caracteres.");
                return;
            }

            try {
                const respuesta = await fetch(`${API_URL}/api/solicitudes-adopcion`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        idAnimal: perrito.idAnimal,
                        nombrePersona: nombrePersona.trim(),
                        telefono: telefono.trim(),
                        correo: correo.trim(),
                        mensaje: mensaje.trim()
                    })
                });

                const resultado = await respuesta.json();

                if (!respuesta.ok) {
                    throw new Error(resultado.mensaje || "No se pudo enviar la solicitud.");
                }

                alert(resultado.mensaje);
            } catch (error) {
                alert(error.message);
                console.error("Error:", error.message);
            }
        });

        informacion.appendChild(nombre);
        informacion.appendChild(edad);
        informacion.appendChild(descripcion);
        informacion.appendChild(boton);

        tarjeta.appendChild(foto);
        tarjeta.appendChild(informacion);
        listaPerritos.appendChild(tarjeta);
    });
}

// Cargar datos iniciales desde MySQL
async function cargarPerritos() {
    const listaPerritos = document.getElementById("listaPerritos");
    if (!listaPerritos) return;
    await obtenerDatosUsuario();

    try {
        const respuesta = await fetch(`${API_URL}/api/perritos`, {
            credentials: "include"
        });

        if (!respuesta.ok) {
            throw new Error("El servidor no pudo cargar los perritos.");
        }

        todosLosPerritos = await respuesta.json();

        if (todosLosPerritos.length === 0) {
            listaPerritos.textContent = "Todavía no hay perritos publicados.";
            return;
        }

        mostrarPerritos(todosLosPerritos);
    } catch (error) {
        console.error("Error:", error.message);
        listaPerritos.textContent = "No se pudieron cargar los perritos.";
    }
}

// Escuchar lo que escribe el usuario en el buscador
const buscador = document.getElementById("buscadorPerritos");
if (buscador) {
    buscador.addEventListener("input", function (e) {
        const texto = e.target.value.toLowerCase().trim();
        const filtrados = todosLosPerritos.filter(p =>
            p.nombre.toLowerCase().includes(texto) ||
            String(p.edad).toLowerCase().includes(texto) ||
            p.descripcion.toLowerCase().includes(texto)
        );
        mostrarPerritos(filtrados);
    });
}

cargarPerritos();