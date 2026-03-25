import AppShell from "../components/layout/AppShell";
import { useLanguage } from "../i18n/LanguageContext";

const copy = {
  uz: {
    eyebrow: "Sayohatni rejalash",
    title: "Safarni aniq reja bilan boshlang",
    description:
      "Hudud tanlash, turar joyni belgilash, restoran va tarixiy joylarni bir marshrutga yig'ish uchun qisqa amaliy sahifa.",
    steps: [
      {
        title: "1. Viloyatni tanlang",
        text: "Avval borishni xohlagan hududni belgilang. Har bir viloyatda mehmonxona, restoran va tarixiy obidalar alohida ko'rsatiladi.",
      },
      {
        title: "2. Asosiy nuqtalarni birlashtiring",
        text: "Kun davomida ko'rmoqchi bo'lgan 2-3 ta joyni tanlang, keyin ularga yaqin restoran yoki mehmonxonani qo'shing.",
      },
      {
        title: "3. Yo'l va vaqtni tekshiring",
        text: "Joylashuv, ish kunlari va narxlarni solishtirib, sizga qulay ketma-ketlikni tanlang.",
      },
    ],
    checklistTitle: "Tezkor checklist",
    checklist: [
      "Qaysi viloyatga borishingizni tanlang",
      "Turar joy yoki mehmonxonani belgilang",
      "1 ta restoran va 2 ta obidani tanlang",
      "Ish kunlari va xaritani tekshiring",
      "Safar uchun telefon va kontaktlarni saqlang",
    ],
    routeTitle: "Namunaviy 1 kunlik reja",
    route: [
      { time: "09:00", title: "Mehmonxonaga joylashish", text: "Hudud markaziga yaqin joy tanlang." },
      { time: "11:00", title: "Tarixiy obidani ko'rish", text: "Batafsil sahifada rasm, tavsif va ish kunlarini tekshiring." },
      { time: "14:00", title: "Mahalliy restoranda tushlik", text: "Taomlar va manzilni ko'rib, yaqin variantni tanlang." },
      { time: "17:00", title: "Kechki sayr yoki ikkinchi manzil", text: "Transport va qolgan vaqtga qarab marshrutni yakunlang." },
    ],
  },
  en: {
    eyebrow: "Plan a Trip",
    title: "Start your trip with a clear plan",
    description:
      "A compact practical page for choosing a region, finding a stay, and combining restaurants and landmarks into one route.",
    steps: [
      {
        title: "1. Choose a region",
        text: "Start with the destination. Each region shows its hotels, restaurants, and historic places separately.",
      },
      {
        title: "2. Combine key stops",
        text: "Pick two or three places for the day, then add a nearby restaurant or hotel to the route.",
      },
      {
        title: "3. Check timing and access",
        text: "Compare location, working days, and pricing before finalizing the order of your trip.",
      },
    ],
    checklistTitle: "Quick checklist",
    checklist: [
      "Choose the region you want to visit",
      "Select a hotel or stay option",
      "Add one restaurant and two landmarks",
      "Review map and opening days",
      "Save useful phone numbers and contacts",
    ],
    routeTitle: "Sample one-day route",
    route: [
      { time: "09:00", title: "Check in at the hotel", text: "Choose a stay close to the region center." },
      { time: "11:00", title: "Visit a landmark", text: "Use the detail page to review images, description, and opening days." },
      { time: "14:00", title: "Lunch at a local restaurant", text: "Compare dishes and location before choosing." },
      { time: "17:00", title: "Evening walk or second stop", text: "Finish the route based on transport and time left." },
    ],
  },
  ru: {
    eyebrow: "План поездки",
    title: "Начните поездку с понятного плана",
    description:
      "Практичная страница для выбора региона, проживания, ресторанов и исторических мест в одном маршруте.",
    steps: [
      {
        title: "1. Выберите регион",
        text: "Сначала определите направление. В каждом регионе отдельно показаны отели, рестораны и исторические объекты.",
      },
      {
        title: "2. Соберите ключевые точки",
        text: "Выберите 2-3 места на день, затем добавьте к ним ближайший ресторан или отель.",
      },
      {
        title: "3. Проверьте время и маршрут",
        text: "Сравните расположение, дни работы и цены перед финальным порядком поездки.",
      },
    ],
    checklistTitle: "Быстрый чеклист",
    checklist: [
      "Выберите регион поездки",
      "Определите отель или место проживания",
      "Добавьте один ресторан и два объекта",
      "Проверьте карту и дни работы",
      "Сохраните полезные контакты",
    ],
    routeTitle: "Пример плана на 1 день",
    route: [
      { time: "09:00", title: "Заселение в отель", text: "Выберите место рядом с центром региона." },
      { time: "11:00", title: "Посещение достопримечательности", text: "Откройте детальную страницу и проверьте фото, описание и дни работы." },
      { time: "14:00", title: "Обед в местном ресторане", text: "Сравните блюда и локацию перед выбором." },
      { time: "17:00", title: "Вечерняя прогулка или вторая точка", text: "Завершите маршрут с учетом транспорта и оставшегося времени." },
    ],
  },
};

function PlanTripPage() {
  const { language } = useLanguage();
  const text = copy[language] || copy.uz;

  return (
    <AppShell navMode="region">
      <section className="info-page">
        <div className="info-hero">
          <p className="eyebrow">{text.eyebrow}</p>
          <h1>{text.title}</h1>
          <p>{text.description}</p>
        </div>

        <div className="experience-grid">
          {text.steps.map((step) => (
            <article className="info-panel experience-card" key={step.title}>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </article>
          ))}
        </div>

        <div className="plan-trip-layout">
          <section className="info-panel plan-checklist">
            <h2>{text.checklistTitle}</h2>
            <div className="plan-checklist-list">
              {text.checklist.map((item) => (
                <div className="plan-checklist-item" key={item}>
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="info-panel plan-route">
            <h2>{text.routeTitle}</h2>
            <div className="plan-route-list">
              {text.route.map((item) => (
                <article className="plan-route-item" key={`${item.time}-${item.title}`}>
                  <span className="plan-route-time">{item.time}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </AppShell>
  );
}

export default PlanTripPage;
