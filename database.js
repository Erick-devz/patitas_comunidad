const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

const conexion = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    multipleStatements: true
});

async function inicializarBD() {
    const [tablas] = await conexion.query("SHOW TABLES");
    if (tablas.length === 0) {
        const rutaSql = path.join(__dirname, "patitas_comunidad.sql");
        let sql = fs.readFileSync(rutaSql, "utf8");
        sql = sql.replace(/CREATE DATABASE[^;]*;/gi, "");
        sql = sql.replace(/USE\s+[^;]*;/gi, "");
        await conexion.query(sql);
        console.log("Base de datos importada correctamente desde patitas_comunidad.sql");
    }
}

inicializarBD().catch((err) => {
    console.error("Error al importar patitas_comunidad.sql:", err);
});

module.exports = conexion;