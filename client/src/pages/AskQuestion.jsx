import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import api, { getTeachers } from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AskQuestion = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [teacherId, setTeacherId] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Öğretmen listesini sunucudan yükle
  useEffect(() => {
    let isMounted = true;

    getTeachers()
      .then((response) => {
        if (!isMounted) return;
        const teachersList = response.data || [];
        setTeachers(teachersList);
        setTeacherId(teachersList?.[0]?._id || '');
      })
      .catch(() => {
        if (isMounted) setError('Öğretmen listesi yüklenirken bir hata oluştu.');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Yeni soru gönderme işlemi
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!description.trim()) {
      setError('Lütfen soru açıklamasını girin.');
      return;
    }

    if (!teacherId) {
      setError('Lütfen bir öğretmen seçin.');
      return;
    }

    setLoading(true);

    try {
      let imageUrl = '';

      if (imageFile) {
        const cloudData = new FormData();
        cloudData.append('file', imageFile);
        cloudData.append('upload_preset', 'edusolve_unsigned');

        const cloudResponse = await axios.post(
          'https://api.cloudinary.com/v1_1/dunvc28bs/image/upload',
          cloudData
        );

        imageUrl = cloudResponse.data.secure_url || '';
      }

      await api.post('/questions', { description, teacherId, imageUrl });
      setSuccess('Soru başarıyla gönderildi. Dashboard sayfasına yönlendiriliyorsunuz...');
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Soru gönderilirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'student') {
    return (
      <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-10 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
          <h1 className="text-2xl font-semibold text-slate-950">Erişim engellendi</h1>
          <p className="mt-4 text-slate-600">Bu sayfaya sadece öğrenci kullanıcılar erişebilir.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200 sm:p-10">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">EduSolve</p>
          <h1 className="mt-4 text-3xl font-semibold text-slate-950 sm:text-4xl">Soru Sor</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Aşağıya soru açıklamanızı yazın ve seçtiğiniz öğretmene gönderin.
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Öğretmen Seçin</span>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
            >
              <option value="">Bir öğretmen seçin</option>
              {teachers.map((teacher) => (
                <option key={teacher._id} value={teacher._id}>
                  {teacher.name} ({teacher.email})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Soru Açıklaması</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              placeholder="Sorunuzu detaylı şekilde yazın..."
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Görsel Yükle (isteğe bağlı)</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition file:mr-4 file:rounded-full file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-sky-500"
            />
          </label>

          {error && (
            <p className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>
          )}
          {success && (
            <p className="rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-3xl bg-sky-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Gönderiliyor...' : 'Soru Gönder'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AskQuestion;
