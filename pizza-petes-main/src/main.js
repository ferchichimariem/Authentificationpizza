// === Importations ===
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// === Configuration de l'app ===
const app = express();
app.use(cors());
app.use(express.json());

// === Connexion à MongoDB ===
const connectDB = async () => {
  try {
    console.log('🔄 Connexion à MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connecté !');
  } catch (error) {
    console.error('❌ Erreur MongoDB:', error.message);
    process.exit(1);
  }
};

// === Schéma utilisateur ===
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName:  { type: String, required: true },
  address:   { type: String, required: true },
  city:      { type: String, required: true },
  state:     { type: String, required: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },
});

const User = mongoose.model('User', userSchema);

// === Route de test ===
app.get('/', (req, res) => {
  res.json({ message: '🍕 Backend Pizza Pete’s fonctionne !', status: 'OK' });
});

// === Route d’inscription ===
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, address, city, state, email, password } = req.body;

    // Vérification des champs
    if (!firstName || !lastName || !address || !city || !state || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Données invalides',
      });
    }

    // Vérifie si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Utilisateur déjà existant avec cet email',
      });
    }

    // Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Création de l'utilisateur
    const newUser = await User.create({
      firstName,
      lastName,
      address,
      city,
      state,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      user: {
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
  }
});

// === Route de connexion ===
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérifie si les champs sont remplis
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
    }

    // Vérifie si l'utilisateur existe
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: 'Utilisateur introuvable' });
    }

    // Vérifie le mot de passe
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ success: false, message: 'Mot de passe incorrect' });
    }

    // Génère un token JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secret123', { expiresIn: '1h' });

    res.status(200).json({
      success: true,
      message: 'Connexion réussie ✅',
      token,
      user: {
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur', error: error.message });
  }
});

// === Démarrage du serveur ===
const startServer = async () => {
  await connectDB();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log('\n✨✨✨ SERVEUR DÉMARRÉ ✨✨✨');
    console.log(`📍 http://localhost:${PORT}`);
    console.log('==============================\n');
  });
};

startServer();




