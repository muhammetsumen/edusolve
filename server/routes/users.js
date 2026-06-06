const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.get('/teachers', auth, async (req, res) => {
  try {
    const { branch } = req.query;
    const filter = { role: 'teacher' };
    if (branch) {
      filter.branch = branch;
    }

    const teachers = await User.find(filter).select('name email profilePicture branch age');
    return res.status(200).json({ teachers });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

router.put('/profile', auth, async (req, res) => {
  try {
    const { name, age, branch } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (typeof age !== 'undefined') updates.age = age;
    if (branch) updates.branch = branch;

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    return res.status(200).json({ user });
  } catch (error) {
    console.error('Profil güncelleme hatası:', error);
    return res.status(500).json({ message: 'Profil güncellenirken sunucu hatası oluştu' });
  }
});

module.exports = router;
