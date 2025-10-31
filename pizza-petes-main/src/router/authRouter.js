const express = require('express');
const authService = require('../service/authService');
const { registerSchema, loginSchema, validateRequest } = require('../schema');

const router = express.Router();

// Inscription
router.post('/register', validateRequest(registerSchema), (req, res) =>
  authService.register(req, res)
);

// Connexion
router.post('/login', validateRequest(loginSchema), (req, res) =>
  authService.login(req, res)
);

// Liste des utilisateurs
router.get('/users', (req, res) => authService.getUsers(req, res));

// Profil utilisateur
router.get('/profile', (req, res) => authService.getProfile(req, res));

module.exports = router;
