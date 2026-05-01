const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const questionRoutes = require('./routes/questions');
const userRoutes = require('./routes/users');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.send('EduSolve backend is running');
});

async function startServer() {
  if (!MONGODB_URI) {
    console.error('Missing MONGODB_URI in environment variables.');
    process.exit(1);
  }

  try {
    // DOĞRU KOD (YENİ)
    mongoose.connect(process.env.MONGODB_URI)
      .then(() => console.log("MongoDB bağlantısı başarılı!"))
      .catch((err) => console.error("Bağlantı hatası:", err));
    console.log('Connected to MongoDB');

    const PORT = process.env.PORT || 5000;
// Sadece app.listen(PORT, ...) yerine:
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Sunucu ${PORT} portunda ve tüm ağ arayüzlerinde çalışıyor`);
});

  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}

startServer();
