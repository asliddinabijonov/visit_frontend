import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, persistAuthSession } from "../api/visitApi";
import AppShell from "../components/layout/AppShell";
import { useLanguage } from "../i18n/LanguageContext";

const initialForm = {
  username: "",
  password: "",
};

const loginCopy = {
  uz: {
    eyebrow: "Qayta xush kelibsiz",
    title: "Hisobingizga kiring",
    subtitle: "Sayohat rejalari, saqlangan joylar va 360 tajribalarni davom ettiring.",
    submit: "Kirish",
    loading: "Tekshirilmoqda...",
    success: "Muvaffaqiyatli kirildi.",
    username: "Username",
    password: "Parol",
    backHome: "Bosh sahifaga qaytish",
    createAccount: "Yangi hisob yaratish",
    invalid: "Login yoki parol noto'g'ri.",
    expired: "Sessiya tugadi. Qaytadan login qiling.",
    cardTitle: "Nima ochiladi",
    cardBody: "Saqlangan marshrutlar, tarixiy obidalar va immersive media bitta joyda bo'ladi.",
  },
  en: {
    eyebrow: "Welcome back",
    title: "Sign in to your account",
    subtitle: "Continue your trip plans, saved places, and 360 experiences.",
    submit: "Sign In",
    loading: "Checking...",
    success: "Signed in successfully.",
    username: "Username",
    password: "Password",
    backHome: "Back to home",
    createAccount: "Create account",
    invalid: "Invalid username or password.",
    expired: "Your session expired. Please sign in again.",
    cardTitle: "What opens up",
    cardBody: "Saved routes, historic landmarks, and immersive media stay in one place.",
  },
  ru: {
    eyebrow: "С возвращением",
    title: "Войдите в аккаунт",
    subtitle: "Продолжайте планы поездки, сохраненные места и 360-впечатления.",
    submit: "Войти",
    loading: "Проверка...",
    success: "Вход выполнен успешно.",
    username: "Имя пользователя",
    password: "Пароль",
    backHome: "На главную",
    createAccount: "Создать аккаунт",
    invalid: "Неверный логин или пароль.",
    cardTitle: "Что доступно",
    cardBody: "Сохраненные маршруты, исторические места и immersive media в одном месте.",
  },
};

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();
  const copy = loginCopy[language] || loginCopy.uz;
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (location.state?.sessionExpired) {
      setStatus("error");
      setMessage(copy.expired || loginCopy.uz.expired);
      return;
    }

    if (!location.state?.registered) {
      return;
    }

    setForm((current) => ({
      ...current,
      username: location.state.username || current.username,
    }));
    setStatus("success");
    setMessage(copy.success);
  }, [copy.success, location.state]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const data = await loginUser(form);
      persistAuthSession({
        access: data.access,
        refresh: data.refresh,
        username: form.username,
      });
      setStatus("success");
      setMessage(copy.success);
      window.setTimeout(() => navigate("/profile"), 500);
    } catch (error) {
      setStatus("error");
      setMessage(error.message || copy.invalid);
    }
  }

  return (
    <AppShell navMode="region" hideAuthActions>
      <section className="login-page">
        <div className="login-copy">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1>{copy.title}</h1>
          <p>{copy.subtitle}</p>
          <div className="login-copy-card">
            <strong>{copy.cardTitle}</strong>
            <span>{copy.cardBody}</span>
          </div>
          <div className="login-links">
            <Link to="/" className="button button-ghost small">
              {copy.backHome}
            </Link>
            <Link to="/register" className="button button-dark small">
              {copy.createAccount}
            </Link>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            {copy.username}
            <input name="username" value={form.username} onChange={handleChange} required />
          </label>
          <label>
            {copy.password}
            <input type="password" name="password" value={form.password} onChange={handleChange} required />
          </label>
          <button type="submit" className="button button-primary" disabled={status === "loading"}>
            {status === "loading" ? copy.loading : copy.submit}
          </button>
          {message && <p className={`form-message ${status}`}>{message}</p>}
        </form>
      </section>
    </AppShell>
  );
}

export default LoginPage;
