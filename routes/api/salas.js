// routes/api/salas.js
const express = require('express');
const router = express.Router();
const SalaController = require('../../controllers/salaController');

const salaController = new SalaController();

router.get('/', salaController.listarApi);
router.get('/:id', salaController.obtenerPorIdApi);
router.post('/', salaController.crearApi);
router.put('/:id', salaController.actualizarApi);
router.delete('/:id', salaController.eliminarApi);

module.exports = router;
