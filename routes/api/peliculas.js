const express = require('express');
const router = express.Router();
const PeliculaController = require('../../controllers/peliculaController');

const peliculaController = new PeliculaController();

router.get('/', peliculaController.listarApi);
router.get('/:id', peliculaController.obtenerPorIdApi);
router.post('/', peliculaController.crearApi);
router.put('/:id', peliculaController.actualizarApi);
router.delete('/:id', peliculaController.eliminarApi);

module.exports = router;
