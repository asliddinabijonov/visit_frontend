import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

const copy = {
  uz: "Orqaga",
  en: "Back",
  ru: "Назад",
};

function BackButton({ fallbackTo = "/" }) {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const label = copy[language] || copy.uz;

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(fallbackTo);
  };

  return (
    <div className="page-back-wrap">
      <button type="button" className="button button-ghost small page-back-button" onClick={handleBack}>
        ← {label}
      </button>
    </div>
  );
}

export default BackButton;
