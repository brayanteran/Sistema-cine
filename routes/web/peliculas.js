const express = require('express');
const router = express.Router();
const PeliculaController = require('../../controllers/peliculaController');

const peliculaController = new PeliculaController();

router.get('/', peliculaController.listarWeb);
router.get('/nueva', peliculaController.mostrarFormularioNuevo);
router.post('/', peliculaController.guardarNuevo);
router.get('/:id/editar', peliculaController.mostrarFormularioEditar);
router.put('/:id', peliculaController.actualizarWeb);
router.delete('/:id', peliculaController.eliminarWeb);

module.exports = router;
