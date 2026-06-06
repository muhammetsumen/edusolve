const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

const createToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

const buildUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  subjects: user.subjects,
  profilePicture: user.profilePicture,
});

router.post('/register', async (req, res) => {
  const { name, email, password, role, subjects, profilePicture } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({
      name,
      email,
      password,
      role,
      subjects: role === 'teacher' ? subjects || [] : [],
      profilePicture,
    });

    await user.save();

    const token = createToken(user);
    return res.status(201).json({ user: buildUserResponse(user), token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  console.log('GİRİŞ İSTEĞİ GELDİ: ', req.body.email);

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = createToken(user);
    return res.status(200).json({ user: buildUserResponse(user), token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req, res) => {
  return res.status(200).json({ user: req.user });
});

// Tüm öğretmenleri listeleyen rota
router.get('/teachers', auth, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    
    res.status(200).json(teachers);
  } catch (error) {
    console.error("Öğretmen getirme hatası:", error);
    res.status(500).json({ message: 'Öğretmen listesi çekilirken sunucu hatası oluştu.' });
  }
});

module.exports = router;
