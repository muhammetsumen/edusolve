const express = require('express');
const auth = require('../middleware/auth');
const Question = require('../models/Question');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Sadece öğrenciler soru gönderebilir' });
    }

    const { description, teacherId, imageUrl, subject } = req.body;
    if (!description) {
      return res.status(400).json({ message: 'Açıklama gerekli' });
    }

    if (!teacherId) {
      return res.status(400).json({ message: 'Öğretmen seçimi gerekli' });
    }

    const question = new Question({
      studentId: req.user.id,
      teacherId,
      subject: subject || '',
      imageUrl: imageUrl || '',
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

router.put('/:id/solve', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Sadece öğretmenler çözüm gönderebilir' });
    }

    const { solutionDescription, solutionVideoUrl } = req.body;
    if (!solutionDescription && !solutionVideoUrl) {
      return res.status(400).json({ message: 'Çözüm açıklaması veya video URL gerekli' });
    }

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Soru bulunamadı' });
    }

    if (question.teacherId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Bu soruyu çözme yetkiniz yok' });
    }

    question.solutionDescription = solutionDescription || question.solutionDescription;
    question.solutionVideoUrl = solutionVideoUrl || question.solutionVideoUrl;
    question.status = 'answered';

    await question.save();
    return res.status(200).json({ question });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Sunucu hatası oluştu' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ message: 'Sadece öğretmenler beklenen soruları görebilir' });
    }

    const { status } = req.query;
    const filter = { teacherId: req.user.id };
    if (status) {
      filter.status = status;
    } else {
      filter.status = 'pending';
    }

    console.log('=== GET /questions Debug ===');
    console.log('Oegretmen ID:', req.user.id);
    console.log('Query Status:', status);
    console.log('Filter:', JSON.stringify(filter));

    const questions = await Question.find(filter)
      .populate('studentId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    console.log('Bulunan Soru Sayisi:', questions.length);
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
