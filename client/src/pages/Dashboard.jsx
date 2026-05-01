import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  // Kullanıcı bilgileri ve çıkış fonksiyonu
  const { user, logout } = useAuth();
  // Öğrencinin geçmiş soruları
  const [studentQuestions, setStudentQuestions] = useState([]);
  // Öğretmene atanmış bekleyen sorular
  const [teacherQuestions, setTeacherQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // Seçili soru ve modal kontrolü
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showModal, setShowModal] = useState(false);
  // Öğretmen çözüm verisi
  const [solutionDescription, setSolutionDescription] = useState('');
  const [solutionVideoFile, setSolutionVideoFile] = useState(null);
  const [solutionLoading, setSolutionLoading] = useState(false);
  const [solutionError, setSolutionError] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);
  const isTeacher = user?.role === 'teacher';

  // Öğretmene atanmış bekleyen soruları yükle
  useEffect(() => {
    if (!isTeacher) {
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
  }, [isTeacher]);

  // Öğrencinin kendi geçmiş sorularını yükle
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

  // Modal açma fonksiyonu
  const openModal = (question) => {
    setSelectedQuestion(question);
    setShowModal(true);
    setSolutionDescription('');
    setSolutionVideoFile(null);
    setSolutionError('');
  };

  // Modal kapatma fonksiyonu
  const closeModal = () => {
    setShowModal(false);
    setSelectedQuestion(null);
    setSolutionDescription('');
    setSolutionVideoFile(null);
    setSolutionError('');
  };

  // Öğretmenin çözümü göndermesi için form submit işlemi
  const handleSolutionSubmit = async (e) => {
    e.preventDefault();
    if (!selectedQuestion) return;

    if (!solutionDescription.trim() && !solutionVideoFile) {
      setSolutionError('Lütfen çözüm açıklaması veya video seçin.');
      return;
    }

    setSolutionLoading(true);
    setSolutionError('');

    try {
      let solutionVideoUrl = selectedQuestion.solutionVideoUrl || '';

      if (solutionVideoFile) {
        const cloudData = new FormData();
        cloudData.append('file', solutionVideoFile);
        cloudData.append('upload_preset', 'edusolve_unsigned');
        cloudData.append('resource_type', 'video');

        const cloudResponse = await axios.post(
          'https://api.cloudinary.com/v1_1/dunvc28bs/video/upload',
          cloudData
        );

        solutionVideoUrl = cloudResponse.data.secure_url || solutionVideoUrl;
      }

      await api.put(`/questions/${selectedQuestion._id}/solve`, {
        solutionDescription,
        solutionVideoUrl,
      });

      setTeacherQuestions((prev) => prev.filter((q) => q._id !== selectedQuestion._id));
      closeModal();
    } catch (err) {
      setSolutionError(err.response?.data?.message || 'Çözüm gönderilirken bir hata oluştu.');
    } finally {
      setSolutionLoading(false);
    }
  };

  const handleLightboxClose = () => {
    setLightboxImage(null);
  };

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
                    <div
                      className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 cursor-pointer"
                      onClick={() => setLightboxImage(question.imageUrl)}
                    >
                      <img src={question.imageUrl} alt="Soru görseli" className="w-full max-h-[300px] object-contain" />
                    </div>
                  ) : (
                    <div className="mt-4 flex h-52 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}
                  {question.status === 'answered' && (
                    <button
                      type="button"
                      onClick={() => openModal(question)}
                      className="mt-5 rounded-3xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
                    >
                      Çözümü İzle
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {isTeacher && (
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-300/10 ring-1 ring-slate-200">
              <h2 className="text-xl font-semibold text-slate-950">Bana Sorulan Sorular</h2>
              <p className="mt-3 text-sm text-slate-600">Sadece size atanmış soruları aşağıdan takip edebilirsiniz.</p>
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
                    <div
                      className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 cursor-pointer"
                      onClick={() => setLightboxImage(question.imageUrl)}
                    >
                      <img src={question.imageUrl} alt="Soru görseli" className="w-full max-h-[300px] object-contain" />
                    </div>
                  ) : (
                    <div className="mt-4 flex h-56 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => openModal(question)}
                      className="rounded-3xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
                    >
                      Soruyu Gör
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showModal && selectedQuestion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 px-4 py-6">
          <div className="flex flex-col w-11/12 max-w-4xl max-h-[90vh] bg-white rounded-[2rem] shadow-2xl overflow-hidden relative">
            
            {/* --- SABİT HEADER KISMI --- */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-white z-10 shrink-0">
              <div>
                <h3 className="text-xl font-semibold text-slate-950">Soru Detayları</h3>
                <p className="text-sm text-slate-600">{selectedQuestion.studentId?.name || 'Öğrenci'} için soru detayları</p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Kapat"
                className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            {/* --- İÇERİK KISMI --- */}
            {isTeacher ? (
              <form onSubmit={handleSolutionSubmit} className="flex flex-col flex-1 min-h-0">
                {/* KAYDIRILABİLİR İÇERİK */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Soru</p>
                    <p className="mt-3 text-sm leading-6 text-slate-700">{selectedQuestion.description}</p>
                  </div>

                  {selectedQuestion.imageUrl ? (
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                      <img src={selectedQuestion.imageUrl} alt="Soru görseli" className="w-full max-h-[300px] object-contain" />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-slate-700">Alıcı (Öğrenci)</label>
                    <input
                      type="text"
                      value={selectedQuestion.studentId?.name || 'Öğrenci'}
                      disabled
                      className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">Çözüm Açıklaması</label>
                    <textarea
                      value={solutionDescription}
                      onChange={(e) => setSolutionDescription(e.target.value)}
                      rows={5}
                      placeholder="Çözümün ayrıntılarını buraya yazın..."
                      className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">Video Yükle (isteğe bağlı)</label>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setSolutionVideoFile(e.target.files?.[0] || null)}
                      className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none file:mr-4 file:rounded-full file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-sky-500"
                    />
                  </div>

                  {solutionError && (
                    <div className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {solutionError}
                    </div>
                  )}
                </div>

                {/* SABİT FOOTER KISMI */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 shrink-0">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Kapat
                  </button>
                  <button
                    type="submit"
                    disabled={solutionLoading}
                    className="rounded-3xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {solutionLoading ? 'Yükleniyor...' : 'Gönder'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col flex-1 min-h-0">
                {/* ÖĞRENCİ EKRANI KAYDIRILABİLİR İÇERİK */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Soru</p>
                    <p className="mt-3 text-sm leading-6 text-slate-700">{selectedQuestion.description}</p>
                  </div>

                  {selectedQuestion.imageUrl ? (
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                      <img src={selectedQuestion.imageUrl} alt="Soru görseli" className="w-full max-h-[300px] object-contain" />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Resim Yok
                    </div>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-slate-900">Öğretmen Çözüm Açıklaması</p>
                    <p className="mt-3 text-sm leading-6 text-slate-700">
                      {selectedQuestion.solutionDescription || 'Çözüm açıklaması bulunmuyor.'}
                    </p>
                  </div>

                  {selectedQuestion.solutionVideoUrl ? (
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                      <video controls className="w-full max-h-[300px] bg-black object-contain">
                        <source src={selectedQuestion.solutionVideoUrl} type="video/mp4" />
                        Tarayıcınız video etiketini desteklemiyor.
                      </video>
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
                      Çözüm videosu bulunmuyor.
                    </div>
                  )}
                </div>

                {/* ÖĞRENCİ EKRANI SABİT FOOTER */}
                <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 shrink-0">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lightbox Modalı */}
      {lightboxImage && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/80 px-4 py-6">
          <div className="relative max-w-4xl overflow-hidden rounded-[2rem] bg-black shadow-2xl">
            <button
              type="button"
              onClick={handleLightboxClose}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-white"
            >
              Kapat
            </button>
            <img src={lightboxImage} alt="Büyütülmüş görsel" className="h-[80vh] w-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;