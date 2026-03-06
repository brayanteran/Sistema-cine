// controllers/peliculaController.js
const { pool } = require('../config/db');

class PeliculaController {
    
    // API METHODS
    listarApi = async (req, res) => {
        try {
            const [rows] = await pool.query('SELECT * FROM peliculas ORDER BY created_at DESC');
            res.json({
                success: true,
                data: rows,
                total: rows.length
            });
        } catch (error) {
            console.error('Error en listarApi:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    };

    obtenerPorIdApi = async (req, res) => {
        try {
            const [rows] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
            if (rows.length === 0) {
                return res.status(404).json({ success: false, error: 'Película no encontrada' });
            }
            res.json({ success: true, data: rows[0] });
        } catch (error) {
            console.error('Error en obtenerPorIdApi:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    };

    crearApi = async (req, res) => {
        try {
            console.log('Datos recibidos:', req.body); // Para depuración
            const { titulo, genero, duracion, clasificacion } = req.body;
            
            // Validaciones
            if (!titulo || !genero || !duracion || !clasificacion) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Todos los campos son obligatorios',
                    received: req.body
                });
            }
            
            // Asegurar que duracion sea número
            const duracionNum = parseInt(duracion);
            if (isNaN(duracionNum) || duracionNum <= 0) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'La duración debe ser un número válido' 
                });
            }
            
            const [result] = await pool.query(
                'INSERT INTO peliculas (titulo, genero, duracion, clasificacion) VALUES (?, ?, ?, ?)',
                [titulo, genero, duracionNum, clasificacion]
            );
            
            console.log('Resultado inserción:', result); // Para depuración
            
            const [nueva] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [result.insertId]);
            
            res.status(201).json({ 
                success: true, 
                message: 'Película creada exitosamente',
                data: nueva[0] 
            });
        } catch (error) {
            console.error('Error en crearApi:', error);
            res.status(400).json({ success: false, error: error.message });
        }
    };

    actualizarApi = async (req, res) => {
        try {
            const { titulo, genero, duracion, clasificacion } = req.body;
            
            const [existente] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
            if (existente.length === 0) {
                return res.status(404).json({ success: false, error: 'Película no encontrada' });
            }
            
            await pool.query(
                'UPDATE peliculas SET titulo = ?, genero = ?, duracion = ?, clasificacion = ? WHERE id = ?',
                [titulo, genero, duracion, clasificacion, req.params.id]
            );
            
            const [actualizada] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
            
            res.json({ 
                success: true, 
                message: 'Película actualizada exitosamente',
                data: actualizada[0] 
            });
        } catch (error) {
            console.error('Error en actualizarApi:', error);
            res.status(400).json({ success: false, error: error.message });
        }
    };

    eliminarApi = async (req, res) => {
        try {
            const [result] = await pool.query('DELETE FROM peliculas WHERE id = ?', [req.params.id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ success: false, error: 'Película no encontrada' });
            }
            
            res.json({ success: true, message: 'Película eliminada exitosamente' });
        } catch (error) {
            console.error('Error en eliminarApi:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    };

    // WEB METHODS
    listarWeb = async (req, res) => {
        try {
            const [peliculas] = await pool.query('SELECT * FROM peliculas ORDER BY created_at DESC');
            res.render('peliculas/index', { 
                title: 'Películas',
                peliculas,
                active: 'peliculas',
                success_msg: req.query.success,
                error_msg: req.query.error
            });
        } catch (error) {
            console.error('Error en listarWeb:', error);
            res.status(500).render('error', { 
                title: 'Error', 
                message: error.message 
            });
        }
    };

    mostrarFormularioNuevo = (req, res) => {
        res.render('peliculas/nueva', { 
            title: 'Nueva Película', 
            active: 'peliculas',
            error_msg: null,
            pelicula: {}
        });
    };

    guardarNuevo = async (req, res) => {
        try {
            console.log('Datos del formulario:', req.body); // Para depuración
            
            const { titulo, genero, duracion, clasificacion } = req.body;
            
            // Validaciones
            if (!titulo || !genero || !duracion || !clasificacion) {
                return res.render('peliculas/nueva', {
                    title: 'Nueva Película',
                    active: 'peliculas',
                    error_msg: 'Todos los campos son obligatorios',
                    pelicula: req.body
                });
            }
            
            // Asegurar que duracion sea número
            const duracionNum = parseInt(duracion);
            if (isNaN(duracionNum) || duracionNum <= 0) {
                return res.render('peliculas/nueva', {
                    title: 'Nueva Película',
                    active: 'peliculas',
                    error_msg: 'La duración debe ser un número válido',
                    pelicula: req.body
                });
            }
            
            await pool.query(
                'INSERT INTO peliculas (titulo, genero, duracion, clasificacion) VALUES (?, ?, ?, ?)',
                [titulo, genero, duracionNum, clasificacion]
            );
            
            console.log('Película insertada correctamente');
            res.redirect('/peliculas?success= Película creada exitosamente');
            
        } catch (error) {
            console.error('Error al guardar película:', error);
            res.render('peliculas/nueva', {
                title: 'Nueva Película',
                active: 'peliculas',
                error_msg: 'Error en la base de datos: ' + error.message,
                pelicula: req.body
            });
        }
    };

    mostrarFormularioEditar = async (req, res) => {
        try {
            const [pelicula] = await pool.query('SELECT * FROM peliculas WHERE id = ?', [req.params.id]);
            
            if (pelicula.length === 0) {
                return res.redirect('/peliculas?error= Película no encontrada');
            }
            
            res.render('peliculas/editar', { 
                title: 'Editar Película', 
                pelicula: pelicula[0], 
                active: 'peliculas',
                error_msg: null
            });
        } catch (error) {
            console.error('Error en mostrarFormularioEditar:', error);
            res.redirect('/peliculas?error=' + encodeURIComponent(error.message));
        }
    };

    actualizarWeb = async (req, res) => {
        try {
            const { titulo, genero, duracion, clasificacion } = req.body;
            
            await pool.query(
                'UPDATE peliculas SET titulo = ?, genero = ?, duracion = ?, clasificacion = ? WHERE id = ?',
                [titulo, genero, duracion, clasificacion, req.params.id]
            );
            
            res.redirect('/peliculas?success= Película actualizada exitosamente');
        } catch (error) {
            console.error('Error en actualizarWeb:', error);
            res.redirect('/peliculas/' + req.params.id + '/editar?error=' + encodeURIComponent(error.message));
        }
    };

    eliminarWeb = async (req, res) => {
        try {
            await pool.query('DELETE FROM peliculas WHERE id = ?', [req.params.id]);
            res.redirect('/peliculas?success= Película eliminada exitosamente');
        } catch (error) {
            console.error('Error en eliminarWeb:', error);
            res.redirect('/peliculas?error=' + encodeURIComponent(error.message));
        }
    };
}

module.exports = PeliculaController;


