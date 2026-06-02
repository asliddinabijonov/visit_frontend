import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchRegionFull, fetchRegions } from "../api/visitApi";
import StatusState from "../components/common/StatusState";
import AppShell from "../components/layout/AppShell";
import { useLanguage } from "../i18n/LanguageContext";
import { buildCardBackground, getPrimaryImage, slugifyRegionName } from "../utils/region";

const STORAGE_KEY = "visit-trip-plan";

const emptyPlan = { tripName: "", startDate: "", days: "", items: [] };

const categoryOrder = [
  { key: "mehmonxonalar", icon: "🏨" },
  { key: "restoranlar", icon: "🍽️" },
  { key: "tarixiy_obidalar", icon: "🏛️" },
  { key: "gidlar", icon: "🧑‍🏫" },
  { key: "transportlar", icon: "🚕" },
];

const copy = {
  uz: {
    eyebrow: "Sayohatni rejalash",
    title: "O'z sayohatingizni tuzing",
    description:
      "Viloyatni tanlang, mehmonxona, restoran, tarixiy obida, gid va transportni rejangizga qo'shing. Rejangiz brauzeringizda avtomatik saqlanadi.",
    tripNameLabel: "Reja nomi",
    tripNamePlaceholder: "Masalan: Samarqand bo'ylab dam olish",
    startDateLabel: "Boshlanish sanasi",
    daysLabel: "Necha kun",
    regionLabel: "Viloyatni tanlang",
    regionPlaceholder: "— Viloyat —",
    chooseRegionFirst: "Xizmatlarni ko'rish uchun avval viloyatni tanlang.",
    loadingRegions: "Viloyatlar yuklanmoqda...",
    errorRegions: "Viloyatlarni yuklab bo'lmadi.",
    loadingServices: "Xizmatlar yuklanmoqda...",
    errorServices: "Xizmatlarni yuklab bo'lmadi.",
    emptyCategory: "Bu turdagi xizmat topilmadi.",
    add: "Rejaga qo'shish",
    added: "Qo'shildi ✓",
    planTitle: "Mening rejam",
    planEmpty: "Reja hozircha bo'sh. Chapdan xizmatlarni qo'shing.",
    remove: "O'chirish",
    clear: "Rejani tozalash",
    itemsCount: "{count} ta nuqta",
    openRegion: "Viloyatni ochish",
    savedNote: "Reja avtomatik saqlanmoqda",
    cats: {
      mehmonxonalar: "Mehmonxonalar",
      restoranlar: "Restoranlar",
      tarixiy_obidalar: "Tarixiy obidalar",
      gidlar: "Gidlar",
      transportlar: "Transport",
    },
  },
  en: {
    eyebrow: "Plan a Trip",
    title: "Build your own trip",
    description:
      "Choose a region and add hotels, restaurants, landmarks, guides, and transport to your plan. Your plan is saved automatically in your browser.",
    tripNameLabel: "Plan name",
    tripNamePlaceholder: "e.g. Weekend around Samarkand",
    startDateLabel: "Start date",
    daysLabel: "Days",
    regionLabel: "Choose a region",
    regionPlaceholder: "— Region —",
    chooseRegionFirst: "Select a region first to see its services.",
    loadingRegions: "Loading regions...",
    errorRegions: "Failed to load regions.",
    loadingServices: "Loading services...",
    errorServices: "Failed to load services.",
    emptyCategory: "No services of this type found.",
    add: "Add to plan",
    added: "Added ✓",
    planTitle: "My plan",
    planEmpty: "Your plan is empty. Add services from the left.",
    remove: "Remove",
    clear: "Clear plan",
    itemsCount: "{count} stops",
    openRegion: "Open region",
    savedNote: "Plan saved automatically",
    cats: {
      mehmonxonalar: "Hotels",
      restoranlar: "Restaurants",
      tarixiy_obidalar: "Landmarks",
      gidlar: "Guides",
      transportlar: "Transport",
    },
  },
  ru: {
    eyebrow: "План поездки",
    title: "Соберите свою поездку",
    description:
      "Выберите регион и добавьте в план отели, рестораны, памятники, гидов и транспорт. План автоматически сохраняется в браузере.",
    tripNameLabel: "Название плана",
    tripNamePlaceholder: "Напр.: Выходные по Самарканду",
    startDateLabel: "Дата начала",
    daysLabel: "Дней",
    regionLabel: "Выберите регион",
    regionPlaceholder: "— Регион —",
    chooseRegionFirst: "Сначала выберите регион, чтобы увидеть услуги.",
    loadingRegions: "Загрузка регионов...",
    errorRegions: "Не удалось загрузить регионы.",
    loadingServices: "Загрузка услуг...",
    errorServices: "Не удалось загрузить услуги.",
    emptyCategory: "Услуги этого типа не найдены.",
    add: "Добавить в план",
    added: "Добавлено ✓",
    planTitle: "Мой план",
    planEmpty: "План пуст. Добавьте услуги слева.",
    remove: "Удалить",
    clear: "Очистить план",
    itemsCount: "{count} точек",
    openRegion: "Открыть регион",
    savedNote: "План сохраняется автоматически",
    cats: {
      mehmonxonalar: "Отели",
      restoranlar: "Рестораны",
      tarixiy_obidalar: "Памятники",
      gidlar: "Гиды",
      transportlar: "Транспорт",
    },
  },
};

function loadPlan() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    if (stored && Array.isArray(stored.items)) {
      return { ...emptyPlan, ...stored };
    }
  } catch {
    // Ignore malformed storage and start fresh.
  }
  return emptyPlan;
}

function getItemTitle(catKey, item, fallbackIndex) {
  if (catKey === "transportlar") {
    return item.title || item.transport_turi_detail?.turi || `Transport #${fallbackIndex + 1}`;
  }
  return item.title || item.name || item.full_name || `#${item.id ?? fallbackIndex + 1}`;
}

function PlanTripPage() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const text = copy[language] || copy.uz;

  const [regions, setRegions] = useState([]);
  const [regionStatus, setRegionStatus] = useState("loading");
  const [selectedRegionId, setSelectedRegionId] = useState("");
  const [full, setFull] = useState(null);
  const [fullStatus, setFullStatus] = useState("idle");
  const [plan, setPlan] = useState(loadPlan);

  // Viloyatlarni yuklash
  useEffect(() => {
    let active = true;

    fetchRegions()
      .then((data) => {
        if (!active) return;
        setRegions(Array.isArray(data) ? data : []);
        setRegionStatus("success");
      })
      .catch(() => {
        if (active) setRegionStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  // Tanlangan viloyatning to'liq ma'lumotini yuklash
  useEffect(() => {
    if (!selectedRegionId) {
      setFull(null);
      setFullStatus("idle");
      return undefined;
    }

    let active = true;
    setFullStatus("loading");

    fetchRegionFull(selectedRegionId)
      .then((data) => {
        if (!active) return;
        setFull(data || {});
        setFullStatus("success");
      })
      .catch(() => {
        if (active) setFullStatus("error");
      });

    return () => {
      active = false;
    };
  }, [selectedRegionId]);

  // Rejani avtomatik saqlash
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  }, [plan]);

  const selectedRegion = useMemo(
    () => regions.find((region) => String(region.id) === String(selectedRegionId)) || null,
    [regions, selectedRegionId],
  );

  const selectedUids = useMemo(() => new Set(plan.items.map((item) => item.uid)), [plan.items]);

  const updateMeta = (field, value) => {
    setPlan((current) => ({ ...current, [field]: value }));
  };

  const toggleItem = (catKey, icon, item, index) => {
    if (!selectedRegion) return;
    const uid = `${selectedRegion.id}:${catKey}:${item.id ?? index}`;

    setPlan((current) => {
      const exists = current.items.some((entry) => entry.uid === uid);
      if (exists) {
        return { ...current, items: current.items.filter((entry) => entry.uid !== uid) };
      }
      const newItem = {
        uid,
        regionId: selectedRegion.id,
        regionName: selectedRegion.name,
        catKey,
        icon,
        title: getItemTitle(catKey, item, index),
      };
      return { ...current, items: [...current.items, newItem] };
    });
  };

  const removeItem = (uid) => {
    setPlan((current) => ({ ...current, items: current.items.filter((entry) => entry.uid !== uid) }));
  };

  const clearPlan = () => {
    setPlan((current) => ({ ...current, items: [] }));
  };

  return (
    <AppShell navMode="region">
      <section className="info-page">
        <div className="info-hero">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1>{text.title}</h1>
          <p>{text.description}</p>
        </div>

        {/* Reja sozlamalari */}
        <div className="info-panel planner-meta">
          <label className="planner-field">
            <span>{text.tripNameLabel}</span>
            <input
              type="text"
              value={plan.tripName}
              placeholder={text.tripNamePlaceholder}
              onChange={(event) => updateMeta("tripName", event.target.value)}
            />
          </label>
          <label className="planner-field">
            <span>{text.startDateLabel}</span>
            <input
              type="date"
              value={plan.startDate}
              onChange={(event) => updateMeta("startDate", event.target.value)}
            />
          </label>
          <label className="planner-field planner-field-small">
            <span>{text.daysLabel}</span>
            <input
              type="number"
              min="1"
              max="60"
              value={plan.days}
              onChange={(event) => updateMeta("days", event.target.value)}
            />
          </label>
          <label className="planner-field">
            <span>{text.regionLabel}</span>
            <select
              value={selectedRegionId}
              onChange={(event) => setSelectedRegionId(event.target.value)}
              disabled={regionStatus !== "success"}
            >
              <option value="">
                {regionStatus === "loading"
                  ? text.loadingRegions
                  : regionStatus === "error"
                    ? text.errorRegions
                    : text.regionPlaceholder}
              </option>
              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="planner-layout">
          {/* Chap: xizmatlar */}
          <div className="planner-services">
            {!selectedRegionId && (
              <div className="info-panel planner-hint">{text.chooseRegionFirst}</div>
            )}

            {selectedRegionId && fullStatus === "loading" && (
              <div className="info-panel planner-hint">{text.loadingServices}</div>
            )}

            {selectedRegionId && fullStatus === "error" && (
              <StatusState title={text.errorServices} description={text.errorServices} />
            )}

            {selectedRegionId && fullStatus === "success" && full && (
              <>
                {selectedRegion && (
                  <div className="planner-region-head">
                    <h2>{selectedRegion.name}</h2>
                    <button
                      type="button"
                      className="button button-ghost small"
                      onClick={() => navigate(`/region/${slugifyRegionName(selectedRegion.name)}`)}
                    >
                      {text.openRegion}
                    </button>
                  </div>
                )}

                {categoryOrder.map(({ key, icon }) => {
                  const items = Array.isArray(full[key]) ? full[key] : [];
                  return (
                    <section className="info-panel planner-category" key={key}>
                      <h2>
                        <span aria-hidden="true">{icon}</span> {text.cats[key]}
                        <span className="planner-badge">{items.length}</span>
                      </h2>

                      {items.length === 0 ? (
                        <p className="planner-empty-cat">{text.emptyCategory}</p>
                      ) : (
                        <div className="planner-cards">
                          {items.map((item, index) => {
                            const uid = `${selectedRegion.id}:${key}:${item.id ?? index}`;
                            const active = selectedUids.has(uid);
                            const image = getPrimaryImage(item);
                            return (
                              <article
                                key={uid}
                                className={`planner-card${active ? " is-active" : ""}`}
                              >
                                <div className="planner-card-media" style={buildCardBackground(image)} />
                                <div className="planner-card-body">
                                  <strong>{getItemTitle(key, item, index)}</strong>
                                  {item.location && <span className="planner-card-meta">📍 {item.location}</span>}
                                  <button
                                    type="button"
                                    className={`button ${active ? "button-ghost" : "button-primary"} small planner-add`}
                                    onClick={() => toggleItem(key, icon, item, index)}
                                  >
                                    {active ? text.added : text.add}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </>
            )}
          </div>

          {/* O'ng: reja */}
          <aside className="info-panel planner-plan">
            <div className="planner-plan-head">
              <h2>{text.planTitle}</h2>
              <span className="planner-badge">
                {text.itemsCount.replace("{count}", String(plan.items.length))}
              </span>
            </div>

            {plan.tripName && <p className="planner-plan-name">“{plan.tripName}”</p>}

            {plan.items.length === 0 ? (
              <p className="planner-empty-cat">{text.planEmpty}</p>
            ) : (
              <>
                <ol className="planner-plan-list">
                  {plan.items.map((item) => (
                    <li key={item.uid} className="planner-plan-item">
                      <span className="planner-plan-icon" aria-hidden="true">{item.icon}</span>
                      <span className="planner-plan-text">
                        <strong>{item.title}</strong>
                        <em>{item.regionName} · {text.cats[item.catKey]}</em>
                      </span>
                      <button
                        type="button"
                        className="planner-plan-remove"
                        aria-label={text.remove}
                        onClick={() => removeItem(item.uid)}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ol>

                <button type="button" className="button button-ghost small planner-clear" onClick={clearPlan}>
                  {text.clear}
                </button>
              </>
            )}

            <p className="planner-saved-note">💾 {text.savedNote}</p>
          </aside>
        </div>
      </section>
    </AppShell>
  );
}

export default PlanTripPage;
