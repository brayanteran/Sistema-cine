// app.js
const express = require('express');
const morgan = require('morgan');
const ejsLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');
const path = require('path');
const { testConnection } = require('./config/db');
require('dotenv').config();

// Importar rutas API
const peliculasApiRouter = require('./routes/api/peliculas');
const salasApiRouter = require('./routes/api/salas');

// Importar rutas Web
const peliculasWebRouter = require('./routes/web/peliculas');
const salasWebRouter = require('./routes/web/salas');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurar method-override para usar PUT y DELETE
app.use(methodOverride('_method'));

// Probar conexión a MySQL
testConnection();

// Middlewares
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(ejsLayouts);

// Variables globales para las vistas
app.use((req, res, next) => {
    res.locals.success_msg = req.query.success;
    res.locals.error_msg = req.query.error;
    next();
});

// Configuración de EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layouts/layout');

// ============================================
// RUTAS API (JSON)
// ============================================
app.use('/api/peliculas', peliculasApiRouter);
app.use('/api/salas', salasApiRouter);

// ============================================
// RUTAS WEB (Vistas)
// ============================================
app.use('/peliculas', peliculasWebRouter);
app.use('/salas', salasWebRouter);

// Página de inicio
app.get('/', async (req, res) => {
    try {
        const { pool } = require('./config/db');
        const [peliculas] = await pool.query('SELECT COUNT(*) as total FROM peliculas');
        const [salas] = await pool.query('SELECT COUNT(*) as total FROM salas');
        
        res.render('index', { 
            title: 'Inicio',
            active: 'inicio',
            totalPeliculas: peliculas[0].total,
            totalSalas: salas[0].total
        });
    } catch (error) {
        res.render('index', { 
            title: 'Inicio',
            active: 'inicio',
            totalPeliculas: 0,
            totalSalas: 0
        });
    }
});

// Ruta 404
app.use((req, res) => {
    res.status(404).render('404', { 
        title: 'Página no encontrada'
    });
});

// Manejador de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('error', { 
        title: 'Error',
        message: err.message
    });
});

app.listen(PORT, () => {
    console.log('╔════════════════════════════════════╗');
    console.log('║   🎬 SISTEMA DE CINE               ║');
    console.log('║   VERSIÓN CON INTERFAZ AMIGABLE    ║');
    console.log('╚════════════════════════════════════╝');
    console.log(`🌐 Servidor: http://localhost:${PORT}`);
    console.log('📌 Métodos HTTP: GET, POST, PUT, DELETE');
    console.log('🎨 Interfaz: EJS + CSS Moderno');
    console.log('📊 Entidades: Películas y Salas');
});
