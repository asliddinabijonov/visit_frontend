import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { createComment, fetchRegionFull, fetchRegions, getStoredAuthUsername, isAuthenticated } from "../api/visitApi";
import StatusState from "../components/common/StatusState";
import AppShell from "../components/layout/AppShell";
import { useLanguage } from "../i18n/LanguageContext";
import {
  buildServiceFacts,
  buildServiceTitle,
  findServiceItem,
  formatDetailText,
  getAllImages,
  getPosterUrl,
  getServiceDescription,
  getVideoTypeLabel,
  getVideoUrl,
  resolveMeta,
  resolveRegionBySlug,
} from "../utils/region";

function ServiceDetailPage() {
  const { slug = "", type = "restaurants", itemKey = "" } = useParams();
  const { t } = useLanguage();
  const [region, setRegion] = useState(null);
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState("loading");
  const [imageIndex, setImageIndex] = useState(0);
  const [commentForm, setCommentForm] = useState({ comment: "", rating: "5" });
  const [commentStatus, setCommentStatus] = useState("idle");
  const [commentMessage, setCommentMessage] = useState("");
  const [authState, setAuthState] = useState({
    isLoggedIn: isAuthenticated(),
    username: getStoredAuthUsername(),
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const regions = await fetchRegions();
        const currentRegion = resolveRegionBySlug(regions, slug);

        if (!currentRegion) {
          if (active) {
            setStatus("empty");
          }
          return;
        }

        const full = await fetchRegionFull(currentRegion.id);
        const currentItem = findServiceItem(full, type, itemKey);

        if (!active) {
          return;
        }

        setRegion(currentRegion);
        setItem(currentItem);
        setStatus(currentItem ? "success" : "empty");
      } catch {
        if (active) {
          setStatus("error");
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [itemKey, slug, type]);

  const meta = resolveMeta(type, t);
  const facts = buildServiceFacts(type, item, t);
  const comments = item?.comments || [];
  const galleryImages = getAllImages(item);
  const videoUrl = getVideoUrl(item);
  const posterUrl = getPosterUrl(item);
  const isVideo360 = item?.video_type === "360";

  useEffect(() => {
    setImageIndex(0);
  }, [slug, type, itemKey]);

  useEffect(() => {
    const syncAuth = () => {
      setAuthState({
        isLoggedIn: isAuthenticated(),
        username: getStoredAuthUsername(),
      });
    };

    window.addEventListener("visit-auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("visit-auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const isMapUrl = (value) => {
    if (!value || typeof value !== "string") {
      return false;
    }

    return /^https?:\/\//i.test(value) && /(google\.[^/]+\/maps|google\.com\/maps|maps\.app\.goo\.gl|yandex|openstreetmap)/i.test(value);
  };

  const getMapEmbedUrl = (value) => {
    const normalized = String(value || "").trim();

    if (!normalized) {
      return "";
    }

    if (!isMapUrl(normalized)) {
      return `https://www.google.com/maps?q=${encodeURIComponent(normalized)}&output=embed`;
    }

    try {
      const parsed = new URL(normalized);
      const directQuery =
        parsed.searchParams.get("q") ||
        parsed.searchParams.get("query") ||
        parsed.searchParams.get("destination") ||
        parsed.searchParams.get("ll");

      if (directQuery) {
        return `https://www.google.com/maps?q=${encodeURIComponent(directQuery)}&output=embed`;
      }

      if (parsed.hostname.includes("openstreetmap")) {
        return normalized;
      }

      return `https://www.google.com/maps?q=${encodeURIComponent(normalized)}&output=embed`;
    } catch {
      return "";
    }
  };

  const mapFact = facts.find((fact) => fact.label === t("services.location") && isMapUrl(fact.value));
  const visibleFacts = facts.filter((fact) => !(fact.label === t("services.location") && isMapUrl(fact.value)));
  const mapEmbedUrl = getMapEmbedUrl(mapFact?.value || item?.location || "");
  const prefersMapPanel = type === "restaurants" || type === "hotels";
  const sidePanelContent = prefersMapPanel ? (mapEmbedUrl ? "map" : "") : videoUrl ? "video" : mapEmbedUrl ? "map" : "";
  const artefacts = type === "guides" && item?.artefaktlar ? item.artefaktlar : [];
  const dishes = type === "restaurants" && item?.taomlar ? item.taomlar : [];
  const schedule = item?.kunlar ? item.kunlar.split(",").map((day) => day.trim()).filter(Boolean) : [];
  const resolveCommentTargetType = () => {
    if (type === "restaurants") {
      return "restoran";
    }
    if (type === "hotels") {
      return "mehmonxona";
    }
    if (type === "guides") {
      return "tarixiy_obida";
    }
    if (type === "tours" && item?.kind === "transport") {
      return "transport";
    }
    if (type === "tours" && item?.kind === "guide") {
      return "gid";
    }
    return "";
  };

  const handleCommentChange = (event) => {
    const { name, value } = event.target;
    setCommentForm((current) => ({ ...current, [name]: value }));
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!item || !region) {
      return;
    }

    setCommentStatus("loading");
    setCommentMessage("");

    try {
      const createdComment = await createComment({
        viloyat: region.id,
        target_type: resolveCommentTargetType(),
        object_id: item.id,
        comment: commentForm.comment.trim(),
        rating: Number(commentForm.rating),
      });

      setItem((current) => ({
        ...current,
        comments: [createdComment, ...(current?.comments || [])],
      }));
      setCommentForm({ comment: "", rating: "5" });
      setCommentStatus("success");
      setCommentMessage("Izoh saqlandi.");
    } catch (error) {
      setCommentStatus("error");
      setCommentMessage(error.message || "Izoh yuborilmadi.");
    }
  };

  const translateDay = (day) => {
    const dayMap = {
      "dushanba": "Dushanba",
      "seshanba": "Seshanba",
      "chorshanba": "Chorshanba",
      "payshanba": "Payshanba",
      "juma": "Juma",
      "shanba": "Shanba",
      "yakshanba": "Yakshanba",
    };
    return dayMap[day] || day;
  };

  return (
    <AppShell navMode="region">
      {status !== "success" && (
        <StatusState
          title={status === "error" ? t("detail.errorTitle") : t("detail.emptyTitle")}
          description={
            status === "error" ? t("detail.errorDescription") : t("detail.emptyDescription")
          }
        />
      )}

      {status === "success" && item && region && (
        <section className="detail-page">
          <div className="detail-media-panel">
            <div className="detail-media-head">
              <div className="detail-copy">
                <p className="eyebrow">
                  {region.name} / {meta.title}
                </p>
                <h1>{buildServiceTitle(type, item, t)}</h1>
              </div>
            </div>

            <div className="detail-visual-wrap">
              <div className="detail-visual-carousel detail-visual-stage">
                <div className="detail-visual-track" style={{ transform: `translateX(-${imageIndex * 100}%)` }}>
                  {(galleryImages.length > 0 ? galleryImages : [""]).map((image, index) => (
                    <div key={`${image || "fallback"}-${index}`} className="detail-visual-slide detail-visual-slide-large">
                      {image ? (
                        <img
                          src={image}
                          alt={`${buildServiceTitle(type, item, t)} ${index + 1}`}
                          className="detail-visual-image"
                        />
                      ) : (
                        <div className="detail-visual-fallback" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {galleryImages.length > 1 && (
                <div className="detail-thumbs detail-thumbs-bar">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image}-thumb`}
                      type="button"
                      className={`detail-thumb ${index === imageIndex ? "active" : ""}`}
                      onClick={() => setImageIndex(index)}
                      aria-label={t("detail.thumbLabel", { index: index + 1 })}
                    >
                      <img src={image} alt={t("detail.thumbAlt", { index: index + 1 })} className="detail-thumb-image" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className={`detail-info-panel ${!sidePanelContent ? "single-column" : ""}`}>
            <div className="detail-panel detail-panel-main">
              <h2>{t("detail.mainInfo")}</h2>
              <div className="detail-description-block">
                <p>{formatDetailText(getServiceDescription(item), t("detail.descriptionFallback"))}</p>
              </div>
              <div className="facts-grid facts-grid-split">
                {visibleFacts.map((fact) => (
                  <div className="fact-card" key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>{fact.value}</strong>
                  </div>
                ))}
                {schedule.length > 0 && (
                  <div className="fact-card" key="schedule">
                    <span>{t("detail.schedule")}</span>
                    <strong>{schedule.map((day) => translateDay(day)).join(", ")}</strong>
                  </div>
                )}
              </div>
            </div>

            {sidePanelContent === "video" && (
              <div className="detail-panel detail-panel-side">
                <div className="detail-video-panel">
                  <div className="detail-panel-head">
                    <h2>{t("detail.videoVr")}</h2>
                    <span className={`video-badge ${isVideo360 ? "mode-360" : ""}`}>
                      {getVideoTypeLabel(item?.video_type, t)}
                    </span>
                  </div>
                  <div className={`video-player-wrap ${isVideo360 ? "is-360" : ""}`}>
                    <video className="detail-video-player" controls playsInline poster={posterUrl || undefined}>
                      <source src={videoUrl} />
                      {t("detail.unsupportedVideo")}
                    </video>
                    {isVideo360 && <div className="video-orbit-hint">360</div>}
                  </div>
                  <div className="video-actions">
                    <a className="button button-dark small" href={videoUrl} target="_blank" rel="noreferrer">
                      {t("detail.openNewWindow")}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {sidePanelContent === "map" && (
              <div className="detail-panel detail-panel-side">
                <div className="detail-map-panel">
                  <div className="detail-panel-head">
                    <h2>{t("services.location")}</h2>
                  </div>
                  <iframe
                    className="detail-map-frame"
                    src={mapEmbedUrl}
                    title={`${buildServiceTitle(type, item, t)} map`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            )}
          </div>

          {artefacts.length > 0 && (
            <div className="detail-artefacts-panel detail-panel">
              <div className="detail-panel-head">
                <h2>{t("detail.artefacts") || "Topilmalar"}</h2>
              </div>
              <div className="artefacts-grid">
                {artefacts.map((artefact) => (
                  <article className="artefact-card" key={artefact.id}>
                    {artefact.images_detail && artefact.images_detail.length > 0 && (
                      <div className="artefact-image">
                        <img
                          src={artefact.images_detail[0].image}
                          alt={artefact.nomi}
                        />
                      </div>
                    )}
                    <div className="artefact-info">
                      <h3>{artefact.nomi}</h3>
                      {artefact.tavsif && <p>{artefact.tavsif}</p>}
                      <div className="artefact-meta">
                        {artefact.davr && <span className="artefact-davr">{artefact.davr}</span>}
                        {artefact.yoshi && <span className="artefact-yoshi">{artefact.yoshi} yil</span>}
                        {artefact.material && <span className="artefact-material">{artefact.material}</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {dishes.length > 0 && (
            <div className="detail-dishes-panel detail-panel">
              <div className="detail-panel-head">
                <h2>{t("detail.dishes") || "Taomlar"}</h2>
              </div>
              <div className="dishes-grid">
                {dishes.map((dish) => (
                  <article className="dish-card" key={dish.id}>
                    {dish.images_detail && dish.images_detail.length > 0 && (
                      <div className="dish-image">
                        <img
                          src={dish.images_detail[0].image}
                          alt={dish.nomi}
                        />
                      </div>
                    )}
                    <div className="dish-info">
                      <h3>{dish.nomi}</h3>
                      {dish.tavsif && <p>{dish.tavsif}</p>}
                      <div className="dish-meta">
                        {dish.category && <span className="dish-category">{dish.category}</span>}
                        {dish.narx && <span className="dish-price">{dish.narx} so'm</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="detail-comments-panel detail-panel">
            <div className="detail-panel-head">
              <h2>{t("detail.comments")}</h2>
              <span className="comments-count">{comments.length}</span>
            </div>
            {authState.isLoggedIn ? (
              <form className="profile-form detail-comment-form" onSubmit={handleCommentSubmit}>
                <div className="profile-form-grid compact">
                  <label className="span-2">
                    Izoh
                    <textarea
                      name="comment"
                      value={commentForm.comment}
                      onChange={handleCommentChange}
                      placeholder={`${authState.username || "Foydalanuvchi"} sifatida izoh qoldiring`}
                      required
                    />
                  </label>
                  <label>
                    Reyting
                    <select name="rating" value={commentForm.rating} onChange={handleCommentChange}>
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <button type="submit" className="button button-primary small" disabled={commentStatus === "loading"}>
                  {commentStatus === "loading" ? "Yuborilmoqda..." : "Izoh yuborish"}
                </button>
                {commentMessage && <p className={`form-message ${commentStatus}`}>{commentMessage}</p>}
              </form>
            ) : (
              <p className="empty-note">
                Comment yozish uchun <Link to="/login">login</Link> qiling.
              </p>
            )}
            {comments.length > 0 ? (
              <div className="comments-list comments-list-wide">
                {comments.map((comment) => (
                  <article className="comment-card comment-card-wide" key={comment.id}>
                    <div className="comment-avatar" aria-hidden="true">
                      {String(comment.user_name || "U").slice(0, 1).toUpperCase()}
                    </div>
                    <div className="comment-body">
                      <strong>{comment.user_name || "Foydalanuvchi"}</strong>
                      <p>{comment.comment}</p>
                      <span>{t("detail.rating", { value: comment.rating || t("detail.ratingMissing") })}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-note">{t("detail.noComments")}</p>
            )}
          </div>
        </section>
      )}
    </AppShell>
  );
}

export default ServiceDetailPage;
