import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [studentQuestions, setStudentQuestions] = useState([]);
  const [teacherQuestions, setTeacherQuestions] = useState([]);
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
        setTeacherQuestions(response.data.questions || []);
      })
      .catch(() => {
        setError('Sorular yüklenirken bir hata oluştu.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [user]);

  useEffect(() => {
    if (user?.role !== 'student') {
      return;
    }

    setLoading(true);
    api
      .get('/questions/my-questions')
      .then((response) => {
        setStudentQuestions(response.data.questions || []);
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
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-950">Eski Sorularım</h2>
                  <p className="mt-3 text-sm text-slate-600">Gönderdiğiniz soruları ve seçilen öğretmenleri burada görebilirsiniz.</p>
                </div>
                <Link
                  to="/ask-question"
                  className="rounded-3xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-500"
                >
                  Yeni Soru Gönder
                </Link>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {loading && (
                <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
                  <p className="text-slate-600">Sorular yükleniyor...</p>
                </div>
              )}

              {!loading && !studentQuestions.length && (
                <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
                  <p className="text-slate-600">Henüz hiç soru sormadınız.</p>
                </div>
              )}

              {!loading && studentQuestions.map((question) => (
                <div key={question._id} className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{question.teacherId?.name || 'Atanmamış'}</p>
                      <p className="text-xs text-slate-500">Seçilen Öğretmen</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {question.status === 'answered' ? 'Cevaplandı' : 'Beklemede'}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-700">{question.description}</p>
                  {question.imageUrl ? (
                    <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                      <img src={question.imageUrl} alt="Soru görseli" className="h-52 w-full object-cover" />
                    </div>
                  ) : (
                    <div className="mt-4 flex h-52 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {user?.role === 'teacher' && (
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <h2 className="text-xl font-semibold text-slate-950">Bana Sorulan Sorular</h2>
              <p className="mt-3 text-sm text-slate-600">
                Sadece size atanmış soruları aşağıdan takip edebilirsiniz.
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

              {!loading && !teacherQuestions.length && !error && (
                <div className="rounded-[2rem] bg-slate-50 p-8 text-slate-600 ring-1 ring-slate-200">
                  Size atanmış soru yok.
                </div>
              )}

              {!loading && teacherQuestions.map((question) => (
                <div
                  key={question._id}
                  className="rounded-[2rem] bg-white p-6 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{question.studentId?.name || 'Öğrenci'}</p>
                      <p className="text-xs text-slate-500">{question.studentId?.email || ''}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      {question.status === 'answered' ? 'Cevaplandı' : 'Beklemede'}
                    </span>
                  </div>
                  <p className="mt-4 text-slate-700">{question.description}</p>
                  {question.imageUrl ? (
                    <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                      <img src={question.imageUrl} alt="Soru görseli" className="h-56 w-full object-cover" />
                    </div>
                  ) : (
                    <div className="mt-4 flex h-56 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      to="#"
                      className="rounded-3xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      İncele
                    </Link>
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
