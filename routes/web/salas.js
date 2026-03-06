// routes/web/salas.js
const express = require('express');
const router = express.Router();
const SalaController = require('../../controllers/salaController');

const salaController = new SalaController();

router.get('/', salaController.listarWeb);
router.get('/nueva', salaController.mostrarFormularioNuevo);
router.post('/', salaController.guardarNuevo);
router.get('/:id/editar', salaController.mostrarFormularioEditar);
router.put('/:id', salaController.actualizarWeb);
router.delete('/:id', salaController.eliminarWeb);

module.exports = router;
