require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const conexion = require("./database");

const app = express();
const puerto = process.env.PORT || 3000;
const esProduccion = process.env.NODE_ENV === "production" || Boolean(process.env.RAILWAY_ENVIRONMENT);

// ======================
// 1. MIDDLEWARES GLOBALES Y SESIONES
// ======================
app.set("trust proxy", 1);

app.use(cors({
    origin: [
        "https://lucecitamendoza.github.io",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: process.env.SESSION_SECRET || "patitas_secreto_escolar_2026",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 2, // 2 horas
        httpOnly: true,
        sameSite: esProduccion ? "none" : "lax",
        secure: esProduccion
    }
}));

// ======================
// 2. MIDDLEWARES DE SEGURIDAD / PROTECCIÓN
// ======================
function verificarSesionHTML(req, res, next) {
    if (req.session && req.session.usuario) {
        return next();
    }
    return res.redirect("/html/login.html");
}

function requiereLogin(req, res, next) {
    if (!req.session || !req.session.usuario) {
        return res.status(401).json({ mensaje: "Debes iniciar sesión." });
    }
    next();
}

// ======================
// 3. PROTECCIÓN DE LAS 3 WEB APPS (ANTES DE express.static)
// ======================
app.get("/html/solicitudes.html", verificarSesionHTML, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "html", "solicitudes.html"));
});

app.get("/html/adopcion.html", verificarSesionHTML, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "html", "adopcion.html"));
});

app.get("/html/calculadora.html", verificarSesionHTML, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "html", "calculadora.html"));
});

// ======================
// 4. ARCHIVOS ESTÁTICOS PÚBLICOS
// ======================
app.use(express.static(path.join(__dirname, "public")));

// ======================
// 5. FUNCIONES DE VALIDACIÓN
// ======================
function esEnteroPositivo(valor) {
    const n = Number(valor);
    return Number.isInteger(n) && n > 0;
}

function textoValido(valor, min, max) {
    if (typeof valor !== "string") return false;
    const limpio = valor.trim();
    return limpio.length >= min && limpio.length <= max;
}

function correoValido(correo) {
    if (typeof correo !== "string") return false;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(correo.trim()) && correo.trim().length <= 100;
}

function telefonoValido(telefono) {
    if (typeof telefono !== "string") return false;
    const limpio = telefono.trim();
    return /^[0-9+\-\s]{7,20}$/.test(limpio);
}

// ======================
// 6. RUTA PRINCIPAL Y AUTENTICACIÓN
// ======================
app.get("/", (req, res) => {
    res.redirect("/html/index.html");
});

app.post("/api/registro", async (req, res) => {
    const { nombre, correo, password } = req.body;

    if (!textoValido(nombre, 3, 80)) {
        return res.status(400).json({ mensaje: "El nombre debe tener entre 3 y 80 caracteres." });
    }
    if (!correoValido(correo)) {
        return res.status(400).json({ mensaje: "Correo no válido." });
    }
    if (!textoValido(password, 6, 50)) {
        return res.status(400).json({ mensaje: "La contraseña debe tener al menos 6 caracteres." });
    }

    try {
        const [existe] = await conexion.execute(
            "SELECT idUsuario FROM usuarios WHERE correo = ?",
            [correo.trim()]
        );

        if (existe.length > 0) {
            return res.status(400).json({ mensaje: "Ese correo ya está registrado." });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await conexion.execute(
            `INSERT INTO usuarios (nombre, correo, passwordHash, rol)
             VALUES (?, ?, ?, ?)`,
            [nombre.trim(), correo.trim(), passwordHash, "moderador"]
        );

        res.status(201).json({ mensaje: "Usuario registrado correctamente. Ya puedes iniciar sesión." });
    } catch (error) {
        console.error("Error en registro:", error.message);
        res.status(500).json({ mensaje: "No se pudo registrar el usuario." });
    }
});

app.post("/api/login", async (req, res) => {
    const { correo, password } = req.body;

    if (!correo || !password) {
        return res.status(400).json({ mensaje: "Escribe correo y contraseña." });
    }

    try {
        const [usuarios] = await conexion.execute(
            "SELECT idUsuario, nombre, correo, passwordHash, rol FROM usuarios WHERE correo = ?",
            [correo.trim()]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({ mensaje: "Correo o contraseña incorrectos." });
        }

        const usuario = usuarios[0];
        const coincide = await bcrypt.compare(password, usuario.passwordHash);

        if (!coincide) {
            return res.status(401).json({ mensaje: "Correo o contraseña incorrectos." });
        }

        req.session.usuario = {
            id: usuario.idUsuario,
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        res.json({
            mensaje: "Inicio de sesión correcto.",
            usuario: req.session.usuario
        });
    } catch (error) {
        console.error("Error en login:", error.message);
        res.status(500).json({ mensaje: "Error al iniciar sesión." });
    }
});

app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ mensaje: "No se pudo cerrar la sesión." });
        }
        res.clearCookie("connect.sid", {
            sameSite: esProduccion ? "none" : "lax",
            secure: esProduccion
        });
        res.json({ mensaje: "Sesión cerrada correctamente." });
    });
});

app.get("/api/usuario-actual", (req, res) => {
    if (req.session && req.session.usuario) {
        res.json({ logueado: true, usuario: req.session.usuario });
    } else {
        res.json({ logueado: false });
    }
});

// ======================
// 7. RUTAS DE LA BASE DE DATOS Y WEB APPS
// ======================
app.get("/api/prueba-db", async (req, res) => {
    try {
        const [filas] = await conexion.execute("SELECT DATABASE() AS baseConectada");
        res.json(filas[0]);
    } catch (error) {
        console.error("Error al conectar con MySQL:", error.message);
        res.status(500).json({ mensaje: "No se pudo conectar con la base de datos." });
    }
});

// Web App 2: Listar perritos disponibles para adopción
app.get("/api/perritos", async (req, res) => {
    try {
        const [perritos] = await conexion.execute(
            `SELECT a.idAnimal, a.nombre, a.edadAproximada AS edad,
                    a.descripcion, a.fotoUrl AS foto
             FROM animales AS a
             INNER JOIN reportes AS r ON r.idAnimal = a.idAnimal
             WHERE r.tipoReporte = ? AND r.estadoReporte = ?
             ORDER BY r.fechaReporte DESC`,
            ["adopcion", "publicado"]
        );
        res.json(perritos);
    } catch (error) {
        console.error("Error al consultar los perritos:", error.message);
        res.status(500).json({ mensaje: "No se pudieron cargar los perritos." });
    }
});

// Web App 2: Crear solicitud de adopción
app.post("/api/solicitudes-adopcion", async (req, res) => {
    const { idAnimal, nombrePersona, telefono, correo, mensaje } = req.body;

    if (!esEnteroPositivo(idAnimal)) {
        return res.status(400).json({ mensaje: "El id del animal no es válido." });
    }
    if (!textoValido(nombrePersona, 3, 80)) {
        return res.status(400).json({ mensaje: "El nombre debe tener entre 3 y 80 caracteres." });
    }
    if (!telefonoValido(telefono)) {
        return res.status(400).json({ mensaje: "El teléfono no tiene un formato válido." });
    }
    if (!correoValido(correo)) {
        return res.status(400).json({ mensaje: "El correo no tiene un formato válido." });
    }
    if (!textoValido(mensaje, 5, 500)) {
        return res.status(400).json({ mensaje: "El mensaje debe tener entre 5 y 500 caracteres." });
    }

    try {
        await conexion.execute(
            `INSERT INTO solicitudesAdopcion
            (idAnimal, nombrePersona, telefono, correo, mensaje, estadoSolicitud)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                Number(idAnimal),
                nombrePersona.trim(),
                telefono.trim(),
                correo.trim(),
                mensaje.trim(),
                "pendiente"
            ]
        );
        res.status(201).json({ mensaje: "Tu solicitud se guardó correctamente." });
    } catch (error) {
        console.error("Error al guardar la solicitud:", error.message);
        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ mensaje: "El animal indicado no existe." });
        }
        res.status(500).json({ mensaje: "No se pudo guardar la solicitud." });
    }
});

// Web App 1 (Protegida): Listar todas las solicitudes
app.get("/api/solicitudes-adopcion", requiereLogin, async (req, res) => {
    try {
        const [solicitudes] = await conexion.execute(
            `SELECT s.idSolicitud, s.nombrePersona, s.telefono, s.correo,
                    s.mensaje, s.estadoSolicitud, s.fechaSolicitud,
                    a.nombre AS nombreAnimal
             FROM solicitudesAdopcion AS s
             INNER JOIN animales AS a ON s.idAnimal = a.idAnimal
             ORDER BY s.fechaSolicitud DESC`
        );
        res.json(solicitudes);
    } catch (error) {
        console.error("Error al consultar solicitudes:", error.message);
        res.status(500).json({ mensaje: "No se pudieron consultar las solicitudes." });
    }
});

// Web App 1 (Protegida): Cambiar estado de una solicitud
app.patch("/api/solicitudes-adopcion/:id/estado", requiereLogin, async (req, res) => {
    const idSolicitud = Number(req.params.id);
    const { estadoSolicitud } = req.body;
    const estadosPermitidos = ["contactada", "aceptada", "rechazada"];

    if (!Number.isInteger(idSolicitud) || idSolicitud <= 0) {
        return res.status(400).json({ mensaje: "El número de solicitud no es válido." });
    }
    if (!estadosPermitidos.includes(estadoSolicitud)) {
        return res.status(400).json({ mensaje: "El estado enviado no es válido." });
    }

    try {
        const [resultado] = await conexion.execute(
            "UPDATE solicitudesAdopcion SET estadoSolicitud = ? WHERE idSolicitud = ?",
            [estadoSolicitud, idSolicitud]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró esa solicitud." });
        }

        res.json({ mensaje: "El estado de la solicitud se actualizó a " + estadoSolicitud + "." });
    } catch (error) {
        console.error("Error al actualizar la solicitud:", error.message);
        res.status(500).json({ mensaje: "No se pudo actualizar la solicitud." });
    }
});

// ======================
// 8. INICIAR SERVIDOR
// ======================
app.listen(puerto, () => {
    console.log("Servidor iniciado en http://localhost:" + puerto);
});