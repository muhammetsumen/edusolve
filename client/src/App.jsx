import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AskQuestion from './pages/AskQuestion';
import ProtectedRoute from './components/ProtectedRoute';

const navLinkClass = ({ isActive }) =>
  isActive
    ? 'rounded-full bg-sky-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition'
    : 'rounded-full px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100';

const Home = () => (
  <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
    <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
      <div className="space-y-6">
        <p className="inline-flex rounded-full bg-sky-100 px-4 py-1 text-sm font-semibold text-sky-700">EduSolve</p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">
          Öğrenciler ve öğretmenler için akıllı soru çözüm platformu
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-slate-600">
          Akademik sorularınızı hızlıca paylaşın, öğretmenler cevaplasın. Kayıt olun, giriş yapın ve EduSolve deneyimine başlayın.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <NavLink to="/register" className="rounded-full bg-sky-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:bg-sky-500">
            Kayıt Ol
          </NavLink>
          <NavLink to="/login" className="rounded-full border border-slate-300 bg-white px-7 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50">
            Giriş Yap
          </NavLink>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-8 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.35)] ring-1 ring-slate-200">
        <div className="space-y-4">
          <div className="rounded-3xl bg-slate-950/95 px-6 py-5 text-white shadow-xl shadow-slate-950/20">
            <p className="text-sm uppercase tracking-[0.28em] text-sky-300">Çözüm odaklı</p>
            <h2 className="mt-4 text-2xl font-semibold">Sorularınızı hızla gönderin</h2>
            <p className="mt-3 text-slate-300">Ödevlerinizi ve konuları yalnız bırakmayın. Öğretmenler size en iyi şekilde yardım eder.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Öğrenciler</h3>
              <p className="mt-2 text-sm text-slate-600">Sorularını paylaşır, cevap bekler.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5">
              <h3 className="font-semibold text-slate-900">Öğretmenler</h3>
              <p className="mt-2 text-sm text-slate-600">Soruları görüntüler ve yanıtlar.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="grid gap-6 rounded-[2rem] bg-white p-8 shadow-[0_24px_56px_-24px_rgba(15,23,42,0.25)] ring-1 ring-slate-200 md:grid-cols-3">
      <div className="space-y-3">
        <p className="text-sm font-semibold text-sky-600">Hızlı Başlangıç</p>
        <h3 className="text-xl font-semibold text-slate-950">Platforma kolay erişim</h3>
        <p className="text-sm text-slate-600">Tek tıkla kayıt ol, sorularını yükle ve öğretmenlerle iletişim kur.</p>
      </div>
      <div className="rounded-3xl bg-slate-50 p-6">
        <p className="font-semibold text-slate-950">Güvenli kimlik doğrulama</p>
        <p className="mt-2 text-sm text-slate-600">Token tabanlı giriş ile verilerin güvende kalmasını sağlıyoruz.</p>
      </div>
      <div className="rounded-3xl bg-slate-50 p-6">
        <p className="font-semibold text-slate-950">Responsive tasarım</p>
        <p className="mt-2 text-sm text-slate-600">Mobilde ve masaüstünde aynı profesyonel deneyim.</p>
      </div>
    </section>
  </div>
);

function App() {
  const { user, logout } = useAuth();

  return (
    <Router>
      <div className="min-h-screen bg-slate-100 text-slate-900">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <NavLink to="/" className="text-lg font-bold text-slate-950">EduSolve</NavLink>
              <nav className="flex flex-wrap items-center gap-3">
                <NavLink to="/" className={navLinkClass}>Ana Sayfa</NavLink>
                {user && <NavLink to="/dashboard" className={navLinkClass}>Panel</NavLink>}
                {!user && <NavLink to="/register" className={navLinkClass}>Kayıt Ol</NavLink>}
                {!user && <NavLink to="/login" className={navLinkClass}>Giriş Yap</NavLink>}
              </nav>
            </div>
            {user && (
              <button
                onClick={logout}
                className="rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                Çıkış Yap
              </button>
            )}
          </div>
        </header>

        <main className="min-h-[calc(100vh-80px)] bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_40%)] py-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ask-question"
              element={
                <ProtectedRoute>
                  <AskQuestion />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
