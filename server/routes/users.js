const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

router.get('/teachers', auth, async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('name email profilePicture');
    return res.status(200).json({ teachers });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

module.exports = router;
