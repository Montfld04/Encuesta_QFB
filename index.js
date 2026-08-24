const express = require('express');
const path = require('path');
const { Pool } = require('pg');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conexión a la base de datos PostgreSQL mediante la variable de entorno de Render
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

// Crear la tabla automáticamente la primera vez que se ejecute el servidor
const inicializarBD = async () => {
    const query = `
        CREATE TABLE IF NOT EXISTS respuestas (
            id SERIAL PRIMARY KEY,
            fecha TEXT,
            nombre TEXT,
            genero TEXT,
            telefono TEXT,
            correo TEXT,
            comunidad_indigena TEXT,
            discapacidad TEXT,
            codigo TEXT,
            carrera TEXT,
            semestre TEXT,
            ciclo_ingreso TEXT,
            turno TEXT,
            tramite TEXT,
            p1 TEXT,
            p2 TEXT,
            p3 TEXT,
            p4 TEXT,
            p5 TEXT,
            sugerencias TEXT
        );
    `;
    try {
        await pool.query(query);
        console.log("Tabla 'respuestas' lista en PostgreSQL.");
    } catch (err) {
        console.error("Error al inicializar la base de datos:", err.message);
    }
};

inicializarBD();

// Ruta principal para cargar la encuesta
app.get('/', (req, res) => {
    res.render('encuesta');
});

// Ruta para guardar la encuesta
app.post('/enviar', async (req, res) => {
    const datos = req.body;
    const fecha = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City' });

    const query = `
        INSERT INTO respuestas (
            fecha, nombre, genero, telefono, correo, 
            comunidad_indigena, discapacidad, codigo, carrera, 
            semestre, ciclo_ingreso, turno, tramite, 
            p1, p2, p3, p4, p5, sugerencias
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    `;

    const valores = [
        fecha,
        datos.nombre || '',
        datos.genero || '',
        datos.telefono || datos.numero || '',
        datos.correo || '',
        datos.comunidad_indigena || datos.comIndigena || '',
        datos.discapacidad || datos.discapacitado || '',
        datos.codigo || '',
        datos.carrera || '',
        datos.semestre || '',
        datos.ciclo_ingreso || datos.cicloIngreso || '',
        datos.turno || '',
        datos.tramite || '',
        datos.p1 || '',
        datos.p2 || '',
        datos.p3 || '',
        datos.p4 || '',
        datos.p5 || '',
        datos.sugerencias || ''
    ];

    try {
        await pool.query(query, valores);
        console.log("--> Respuesta guardada en PostgreSQL");
        res.json({ status: 'success', message: '¡Respuestas guardadas exitosamente!' });
    } catch (err) {
        console.error("Error al guardar en PostgreSQL:", err.message);
        res.status(500).json({ status: 'error', message: 'Error interno al guardar en la base de datos.' });
    }
});

// Ruta para ver las respuestas en formato JSON
app.get('/respuestas', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM respuestas ORDER BY id DESC');
        res.json(resultado.rows);
    } catch (err) {
        res.status(500).send('Error al consultar datos: ' + err.message);
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en el puerto ${PORT}`);
});