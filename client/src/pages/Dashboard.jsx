import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'teacher') {
      return;
    }

    setLoading(true);
    api
      .get('/questions')
      .then((response) => {
        setQuestions(response.data.questions || []);
      })
      .catch(() => {
        setError('Sorular yüklenirken bir hata oluştu.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Hoşgeldin, {user?.name}</p>
              <h1 className="mt-4 text-3xl font-semibold text-slate-950">EduSolve Panosu</h1>
              <p className="mt-2 text-sm text-slate-600">Rolün: {user?.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}</p>
            </div>
            <button
              onClick={logout}
              className="inline-flex items-center justify-center rounded-3xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              Çıkış Yap
            </button>
          </div>
        </div>

        {user?.role === 'student' && (
          <div className="grid gap-6 lg:grid-cols-[0.9fr_0.95fr]">
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <h2 className="text-xl font-semibold text-slate-950">Soru Sor</h2>
              <p className="mt-3 text-sm text-slate-600">
                Yeni sorularınızı yükleyin ve öğretmenlerin cevaplamasını bekleyin.
              </p>
              <button
                type="button"
                onClick={() => alert('Soru sorma sayfasına yönlendiriliyorsunuz.')}
                className="mt-6 rounded-3xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-500"
              >
                Soru Sor
              </button>
            </div>

            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-950">Eski Sorularım</h2>
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">0</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">Gönderdiğiniz soruları burada takip edebilirsiniz.</p>
              <div className="mt-6 rounded-3xl border border-dashed border-slate-200 p-5 text-sm text-slate-500">
                Henüz hiç soru sormadınız.
              </div>
            </div>
          </div>
        )}

        {user?.role === 'teacher' && (
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <h2 className="text-xl font-semibold text-slate-950">Cevaplanmayı Bekleyen Sorular</h2>
              <p className="mt-3 text-sm text-slate-600">
                Aşağıdaki soruları inceleyin ve yanıtlayın.
              </p>
            </div>

            <div className="space-y-4">
              {loading && (
                <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
                  <p className="text-slate-600">Sorular yükleniyor...</p>
                </div>
              )}

              {error && (
                <div className="rounded-[2rem] bg-rose-50 p-6 text-sm text-rose-700 ring-1 ring-rose-200">
                  {error}
                </div>
              )}

              {!loading && !questions.length && !error && (
                <div className="rounded-[2rem] bg-slate-50 p-8 text-slate-600 ring-1 ring-slate-200">
                  Şu anda bekleyen soru yok. Yeni sorular için öğrencilere geri dönün.
                </div>
              )}

              {questions.map((question) => (
                <div
                  key={question._id}
                  className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{question.studentId?.name || 'Öğrenci'}</p>
                      <p className="text-xs text-slate-500">{question.studentId?.email || ''}</p>
                    </div>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">{question.status}</span>
                  </div>
                  <p className="mt-4 text-slate-700">{question.description}</p>
                  {question.imageUrl && (
                    <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200">
                      <img src={question.imageUrl} alt="Soru eki" className="h-56 w-full object-cover" />
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="#"
                      className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      İncele
                    </Link>
                    <button
                      type="button"
                      className="rounded-3xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
                      onClick={() => alert('Soruyu cevaplama özelliği yakında eklenecek.')}
                    >
                      Cevapla
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
