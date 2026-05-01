const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../config/cloudinary');
const Question = require('../models/Question');

const router = express.Router();

router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Sadece öğrenciler soru gönderebilir' });
    }

    const { description, teacherId } = req.body;
    if (!description) {
      return res.status(400).json({ message: 'Açıklama gerekli' });
    }

    const question = new Question({
      studentId: req.user._id,
      teacherId: teacherId || null,
      imageUrl: req.file?.path || '',
      description,
      status: 'pending',
    });

    await question.save();
    return res.status(201).json({ question });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Sadece öğretmenler bekleyen soruları görebilir' });
    }

    const questions = await Question.find({ status: 'pending' })
      .populate('studentId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return res.status(200).json({ questions });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

// Öğrencinin kendi sorularını listeler
router.get('/my-questions', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Sadece öğrenciler kendi sorularını görebilir' });
    }

    const questions = await Question.find({ studentId: req.user.id })
      .populate('teacherId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ questions });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

module.exports = router;
