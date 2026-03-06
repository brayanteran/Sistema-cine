// controllers/salaController.js
const { pool } = require('../config/db');

class SalaController {
    
    // API METHODS
    listarApi = async (req, res) => {
        try {
            const [rows] = await pool.query('SELECT * FROM salas ORDER BY nombre');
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
            const [rows] = await pool.query('SELECT * FROM salas WHERE id = ?', [req.params.id]);
            if (rows.length === 0) {
                return res.status(404).json({ success: false, error: 'Sala no encontrada' });
            }
            res.json({ success: true, data: rows[0] });
        } catch (error) {
            console.error('Error en obtenerPorIdApi:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    };

    crearApi = async (req, res) => {
        try {
            console.log('Datos recibidos en API:', req.body);
            const { nombre, capacidad, tipo, tiene_dolby } = req.body;
            
            if (!nombre || !capacidad || !tipo) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Nombre, capacidad y tipo son obligatorios' 
                });
            }
            
            const [result] = await pool.query(
                'INSERT INTO salas (nombre, capacidad, tipo, tiene_dolby) VALUES (?, ?, ?, ?)',
                [nombre, parseInt(capacidad), tipo, tiene_dolby ? 1 : 0]
            );
            
            const [nueva] = await pool.query('SELECT * FROM salas WHERE id = ?', [result.insertId]);
            
            res.status(201).json({ 
                success: true, 
                message: 'Sala creada exitosamente',
                data: nueva[0] 
            });
        } catch (error) {
            console.error('Error en crearApi:', error);
            res.status(400).json({ success: false, error: error.message });
        }
    };

    actualizarApi = async (req, res) => {
        try {
            console.log('Actualizando sala ID:', req.params.id);
            console.log('Datos recibidos en API:', req.body);
            
            const { nombre, capacidad, tipo, tiene_dolby } = req.body;
            
            const [existente] = await pool.query('SELECT * FROM salas WHERE id = ?', [req.params.id]);
            if (existente.length === 0) {
                return res.status(404).json({ success: false, error: 'Sala no encontrada' });
            }
            
            await pool.query(
                'UPDATE salas SET nombre = ?, capacidad = ?, tipo = ?, tiene_dolby = ? WHERE id = ?',
                [nombre, parseInt(capacidad), tipo, tiene_dolby ? 1 : 0, req.params.id]
            );
            
            const [actualizada] = await pool.query('SELECT * FROM salas WHERE id = ?', [req.params.id]);
            
            res.json({ 
                success: true, 
                message: 'Sala actualizada exitosamente',
                data: actualizada[0] 
            });
        } catch (error) {
            console.error('Error en actualizarApi:', error);
            res.status(400).json({ success: false, error: error.message });
        }
    };

    eliminarApi = async (req, res) => {
        try {
            const [result] = await pool.query('DELETE FROM salas WHERE id = ?', [req.params.id]);
            
            if (result.affectedRows === 0) {
                return res.status(404).json({ success: false, error: 'Sala no encontrada' });
            }
            
            res.json({ success: true, message: 'Sala eliminada exitosamente' });
        } catch (error) {
            console.error('Error en eliminarApi:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    };

    // WEB METHODS
    listarWeb = async (req, res) => {
        try {
            const [salas] = await pool.query('SELECT * FROM salas ORDER BY nombre');
            res.render('salas/index', { 
                title: 'Salas',
                salas,
                active: 'salas',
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
        res.render('salas/nueva', { 
            title: 'Nueva Sala', 
            active: 'salas',
            error_msg: req.query.error || null,
            sala: {}
        });
    };

    guardarNuevo = async (req, res) => {
        try {
            console.log('Datos del formulario de sala:', req.body);
            
            const { nombre, capacidad, tipo, tiene_dolby } = req.body;
            
            // Validaciones
            if (!nombre || !capacidad || !tipo) {
                return res.render('salas/nueva', {
                    title: 'Nueva Sala',
                    active: 'salas',
                    error_msg: 'Todos los campos son obligatorios',
                    sala: req.body
                });
            }
            
            // Asegurar que capacidad sea número
            const capacidadNum = parseInt(capacidad);
            if (isNaN(capacidadNum) || capacidadNum <= 0) {
                return res.render('salas/nueva', {
                    title: 'Nueva Sala',
                    active: 'salas',
                    error_msg: 'La capacidad debe ser un número válido',
                    sala: req.body
                });
            }
            
            // Convertir tiene_dolby a booleano
            const tieneDolbyVal = tiene_dolby === '1' || tiene_dolby === 1 || tiene_dolby === true;
            
            await pool.query(
                'INSERT INTO salas (nombre, capacidad, tipo, tiene_dolby) VALUES (?, ?, ?, ?)',
                [nombre, capacidadNum, tipo, tieneDolbyVal ? 1 : 0]
            );
            
            console.log('Sala insertada correctamente');
            res.redirect('/salas?success= Sala creada exitosamente');
            
        } catch (error) {
            console.error('Error al guardar sala:', error);
            res.render('salas/nueva', {
                title: 'Nueva Sala',
                active: 'salas',
                error_msg: 'Error en la base de datos: ' + error.message,
                sala: req.body
            });
        }
    };

    mostrarFormularioEditar = async (req, res) => {
        try {
            const [sala] = await pool.query('SELECT * FROM salas WHERE id = ?', [req.params.id]);
            
            if (sala.length === 0) {
                return res.redirect('/salas?error= Sala no encontrada');
            }
            
            res.render('salas/editar', { 
                title: 'Editar Sala', 
                sala: sala[0], 
                active: 'salas',
                error_msg: req.query.error || null
            });
        } catch (error) {
            console.error('Error en mostrarFormularioEditar:', error);
            res.redirect('/salas?error=' + encodeURIComponent(error.message));
        }
    };

    actualizarWeb = async (req, res) => {
        try {
            console.log('Actualizando sala ID:', req.params.id);
            console.log('Datos del formulario:', req.body);
            
            const { nombre, capacidad, tipo, tiene_dolby } = req.body;
            
            // Validaciones
            if (!nombre || !capacidad || !tipo) {
                return res.redirect('/salas/' + req.params.id + '/editar?error=Todos los campos son obligatorios');
            }
            
            // Asegurar que capacidad sea número
            const capacidadNum = parseInt(capacidad);
            if (isNaN(capacidadNum) || capacidadNum <= 0) {
                return res.redirect('/salas/' + req.params.id + '/editar?error=La capacidad debe ser un número válido');
            }
            
            // Verificar que la sala existe
            const [existente] = await pool.query('SELECT * FROM salas WHERE id = ?', [req.params.id]);
            if (existente.length === 0) {
                return res.redirect('/salas?error=Sala no encontrada');
            }
            
            // Convertir tiene_dolby a booleano
            const tieneDolbyVal = tiene_dolby === '1' || tiene_dolby === 1 || tiene_dolby === true;
            
            // Actualizar la sala
            const [result] = await pool.query(
                'UPDATE salas SET nombre = ?, capacidad = ?, tipo = ?, tiene_dolby = ? WHERE id = ?',
                [nombre, capacidadNum, tipo, tieneDolbyVal ? 1 : 0, req.params.id]
            );
            
            console.log('Resultado actualización:', result);
            
            if (result.affectedRows === 0) {
                return res.redirect('/salas/' + req.params.id + '/editar?error=No se pudo actualizar la sala');
            }
            
            res.redirect('/salas?success= Sala actualizada exitosamente');
            
        } catch (error) {
            console.error('Error en actualizarWeb:', error);
            res.redirect('/salas/' + req.params.id + '/editar?error=' + encodeURIComponent(error.message));
        }
    };

    eliminarWeb = async (req, res) => {
        try {
            console.log('Eliminando sala ID:', req.params.id);
            
            const [result] = await pool.query('DELETE FROM salas WHERE id = ?', [req.params.id]);
            
            if (result.affectedRows === 0) {
                return res.redirect('/salas?error=Sala no encontrada');
            }
            
            res.redirect('/salas?success= Sala eliminada exitosamente');
        } catch (error) {
            console.error('Error en eliminarWeb:', error);
            res.redirect('/salas?error=' + encodeURIComponent(error.message));
        }
    };
}

module.exports = SalaController;
