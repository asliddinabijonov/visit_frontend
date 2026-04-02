import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createFeature,
  createLanguage,
  createOwnedResource,
  deleteOwnedResource,
  fetchCurrentUser,
  fetchDishes,
  fetchFeatures,
  fetchLanguages,
  fetchOwnedResources,
  fetchRegions,
  fetchTransportTypes,
  updateCurrentUser,
  updateOwnedResource,
  uploadImage,
} from "../api/visitApi";
import AppShell from "../components/layout/AppShell";

const weekDays = [
  { value: "dushanba", label: "Dushanba" },
  { value: "seshanba", label: "Seshanba" },
  { value: "chorshanba", label: "Chorshanba" },
  { value: "payshanba", label: "Payshanba" },
  { value: "juma", label: "Juma" },
  { value: "shanba", label: "Shanba" },
  { value: "yakshanba", label: "Yakshanba" },
];

const resourceConfig = {
  HOTEL_OWNER: {
    resource: "mehmonxonalar",
    title: "Mehmonxona profili",
    description: "Faqat o'zingizning mehmonxonalaringizni qo'shish, ko'rish va o'chirish mumkin.",
    sectionTitle: "Mehmonxona ma'lumotlari",
    listTitle: "Mening mehmonxonalarim",
    emptyText: "Hozircha mehmonxona qo'shilmagan.",
    uploadLabel: "Mehmonxona rasmlari",
    imageField: "images",
    imageMode: "multiple",
    fields: [
      { name: "title", label: "Nomi", required: true },
      { name: "viloyat", label: "Viloyat", type: "select", optionsKey: "regions", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "location", label: "Manzil" },
      { name: "phone_number", label: "Telefon" },
      { name: "email", label: "Email", type: "email" },
      { name: "kunlar", label: "Ish kunlari", type: "checkbox-group" },
      { name: "xususiyat", label: "Xususiyatlar", type: "multiselect", optionsKey: "features" },
    ],
  },
  RESTAURANT_OWNER: {
    resource: "restoranlar",
    title: "Restoran profili",
    description: "Faqat o'zingizning restoranlaringizni qo'shish, ko'rish va o'chirish mumkin.",
    sectionTitle: "Restoran ma'lumotlari",
    listTitle: "Mening restoranlarim",
    emptyText: "Hozircha restoran qo'shilmagan.",
    uploadLabel: "Restoran rasmlari",
    imageField: "images",
    imageMode: "multiple",
    fields: [
      { name: "title", label: "Nomi", required: true },
      { name: "viloyat", label: "Viloyat", type: "select", optionsKey: "regions", required: true },
      { name: "description", label: "Tavsif", type: "textarea" },
      { name: "location", label: "Manzil" },
      { name: "phone_number", label: "Telefon" },
      { name: "email", label: "Email", type: "email" },
      { name: "kunlar", label: "Ish kunlari", type: "checkbox-group" },
      { name: "xususiyat", label: "Xususiyatlar", type: "multiselect", optionsKey: "features" },
    ],
  },
  TAXI_OWNER: {
    resource: "transportlar",
    title: "Taxi profili",
    description: "Faqat o'zingizning taxi xizmatlaringizni qo'shish, ko'rish va o'chirish mumkin.",
    sectionTitle: "Taxi ma'lumotlari",
    listTitle: "Mening taxi xizmatlarim",
    emptyText: "Hozircha taxi xizmati qo'shilmagan.",
    uploadLabel: "Taxi rasmi",
    imageField: "image",
    imageMode: "single",
    fields: [
      { name: "title", label: "Nomi", required: true },
      { name: "viloyat", label: "Viloyat", type: "select", optionsKey: "regions", required: true },
      { name: "date", label: "Sana", type: "date" },
      { name: "phone_number", label: "Telefon" },
      { name: "email", label: "Email", type: "email" },
      { name: "transport_turi", label: "Transport turi", type: "select", optionsKey: "transportTypes" },
      { name: "xususiyat", label: "Xususiyat", type: "select", optionsKey: "features" },
    ],
  },
  GUIDE: {
    resource: "gidlar",
    title: "Gid profili",
    description: "Gid sifatida profilingizni to'liq to'ldiring, tillarni yangilang va mijozlarga o'zingiz haqingizda batafsil ma'lumot bering.",
    sectionTitle: "Gid ma'lumotlari",
    listTitle: "Mening gid profilim",
    emptyText: "Gid profili hali to'ldirilmagan.",
    uploadLabel: "Gid rasmi",
    imageField: "image",
    imageMode: "single",
    directUpload: true,
    fields: [
      { name: "title", label: "Mutaxassislik", required: true },
      { name: "viloyat", label: "Asosiy viloyat", type: "select", optionsKey: "regions", required: true },
      { name: "phone_number", label: "Telefon", required: true },
      { name: "country", label: "Davlat" },
      { name: "birthday", label: "Tug'ilgan sana", type: "date" },
    ],
    single: true,
  },
};

function buildInitialForm(fields) {
  return fields.reduce(
    (accumulator, field) => ({
      ...accumulator,
      [field.name]: field.type === "multiselect" || field.type === "checkbox-group" ? [] : "",
    }),
    {},
  );
}

function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [accountForm, setAccountForm] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });
  const [regions, setRegions] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [features, setFeatures] = useState([]);
  const [transportTypes, setTransportTypes] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [accountMessage, setAccountMessage] = useState("");
  const [accountMessageType, setAccountMessageType] = useState("success");
  const [isSavingAccount, setIsSavingAccount] = useState(false);
  const [languageInput, setLanguageInput] = useState("");
  const [featureInput, setFeatureInput] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadedImageItems, setUploadedImageItems] = useState([]);
  const [dishItems, setDishItems] = useState([]);
  const [dishForm, setDishForm] = useState({
    restoran: "",
    nomi: "",
    tavsif: "",
    narx: "",
    category: "",
    images: [],
  });
  const [editingDishId, setEditingDishId] = useState(null);
  const [dishMessage, setDishMessage] = useState("");
  const [dishMessageType, setDishMessageType] = useState("success");
  const [isSavingDish, setIsSavingDish] = useState(false);
  const [isUploadingDishImages, setIsUploadingDishImages] = useState(false);
  const [uploadedDishImageItems, setUploadedDishImageItems] = useState([]);

  const config = user ? resourceConfig[user.role] : null;
  const optionSets = {
    regions,
    languages,
    features,
    transportTypes,
  };

  useEffect(() => {
    const token = window.localStorage.getItem("visit-access-token");
    if (!token) {
      navigate("/login");
      return;
    }

    let active = true;

    async function load() {
      try {
        const [currentUser, regionsData, languagesData] = await Promise.all([
          fetchCurrentUser(),
          fetchRegions(),
          fetchLanguages(),
        ]);
        if (!active) {
          return;
        }

        setUser(currentUser);
        setAccountForm({
          username: currentUser.username || "",
          first_name: currentUser.first_name || "",
          last_name: currentUser.last_name || "",
          email: currentUser.email || "",
          password: "",
        });
        setRegions(Array.isArray(regionsData) ? regionsData : []);
        setLanguages(Array.isArray(languagesData) ? languagesData : []);

        const currentConfig = resourceConfig[currentUser.role];
        if (!currentConfig) {
          setStatus("ready");
          return;
        }

        const [featuresData, transportTypesData] = await Promise.all([
          fetchFeatures(),
          fetchTransportTypes(),
        ]);
        if (!active) {
          return;
        }

        setFeatures(Array.isArray(featuresData) ? featuresData : []);
        setTransportTypes(Array.isArray(transportTypesData) ? transportTypesData : []);

        const owned = await fetchOwnedResources(currentConfig.resource);
        if (!active) {
          return;
        }

        const normalized = currentConfig.single ? (owned ? [owned] : []) : Array.isArray(owned) ? owned : [];
        setItems(normalized);
        if (currentUser.role === "RESTAURANT_OWNER") {
          const dishes = await fetchDishes();
          if (!active) {
            return;
          }
          const ownedRestaurantIds = new Set(normalized.map((item) => item.id));
          setDishItems((Array.isArray(dishes) ? dishes : []).filter((item) => ownedRestaurantIds.has(item.restoran)));
        }
        const initialProfileForm = buildInitialForm(currentConfig.fields);
        if (currentConfig.single && normalized[0]) {
          const currentItem = normalized[0];
          setForm({
            ...initialProfileForm,
            ...currentItem,
            kunlar: normalizeCheckboxValues(currentItem.kunlar),
          });
          syncUploadedImagesFromItem(currentItem, currentConfig);
        } else {
          setForm(initialProfileForm);
          setUploadedImageItems([]);
        }
        setStatus("ready");
      } catch (error) {
        if (!active) {
          return;
        }
        setStatus("error");
        setMessageType("error");
        setMessage(error.message || "Profil yuklanmadi.");
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value, options, multiple } = event.target;
    const nextValue = multiple
      ? Array.from(options)
          .filter((option) => option.selected)
          .map((option) => Number(option.value))
      : value;
    setForm((current) => ({ ...current, [name]: nextValue }));
  };

  const handleDishChange = (event) => {
    const { name, value } = event.target;
    setDishForm((current) => ({ ...current, [name]: value }));
  };

  const resetResourceForm = () => {
    if (!config) {
      return;
    }

    setForm(buildInitialForm(config.fields));
    setLanguageInput("");
    setEditingItemId(null);
    setUploadedImageItems([]);
  };

  const resetDishForm = () => {
    setDishForm({
      restoran: "",
      nomi: "",
      tavsif: "",
      narx: "",
      category: "",
      images: [],
    });
    setEditingDishId(null);
    setUploadedDishImageItems([]);
  };

  const normalizeLanguageList = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const getOptionList = (optionsKey) => optionSets[optionsKey] || [];
  const normalizeCheckboxValues = (value) => {
    if (Array.isArray(value)) {
      return value;
    }
    if (typeof value === "string") {
      return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
    return [];
  };

  const getOptionLabel = (option, optionsKey) => {
    if (optionsKey === "regions") {
      return option.name;
    }
    if (optionsKey === "languages") {
      return option.language_name;
    }
    if (optionsKey === "features") {
      return option.turi;
    }
    if (optionsKey === "transportTypes") {
      return option.turi;
    }
    return option.title || option.name || option.language_name || option.turi || option.id;
  };

  const getItemSummary = (item) => {
    if (!item) {
      return "-";
    }

    if (user?.role === "TAXI_OWNER") {
      return item.phone_number || item.email || "Taxi xizmati";
    }

    if (user?.role === "GUIDE") {
      return item.language || item.country || item.phone_number || "Gid profili";
    }

    return item.location || item.description || item.phone_number || "-";
  };

  const getItemMeta = (item) => {
    if (!item) {
      return [];
    }

    if (user?.role === "TAXI_OWNER") {
      return [
        item.transport_turi_detail?.turi,
        item.phone_number,
        item.email,
      ].filter(Boolean);
    }

    if (user?.role === "GUIDE") {
      return [
        item.viloyat ? regions.find((region) => region.id === item.viloyat)?.name : "",
        item.language,
        item.country,
        item.phone_number,
      ].filter(Boolean);
    }

    return [
      item.location,
      item.phone_number,
      item.email,
      item.kunlar,
    ].filter(Boolean);
  };

  const appendGuideLanguage = (value) => {
    const nextLanguage = value.trim();
    if (!nextLanguage) {
      return;
    }

    setForm((current) => {
      const currentLanguages = normalizeLanguageList(current.language || "");
      const exists = currentLanguages.some((item) => item.toLowerCase() === nextLanguage.toLowerCase());
      if (exists) {
        return current;
      }

      return {
        ...current,
        language: [...currentLanguages, nextLanguage].join(", "),
      };
    });
    setLanguageInput("");
  };

  const handleCheckboxGroupChange = (name, nextValue, checked) => {
    setForm((current) => {
      const currentValues = normalizeCheckboxValues(current[name]);
      return {
        ...current,
        [name]: checked
          ? [...new Set([...currentValues, nextValue])]
          : currentValues.filter((item) => item !== nextValue),
      };
    });
  };

  const handleMultiSelectToggle = (name, nextValue, checked) => {
    setForm((current) => {
      const currentValues = Array.isArray(current[name]) ? current[name] : [];
      return {
        ...current,
        [name]: checked
          ? [...new Set([...currentValues, nextValue])]
          : currentValues.filter((item) => item !== nextValue),
      };
    });
  };

  const removeGuideLanguage = (languageName) => {
    setForm((current) => ({
      ...current,
      language: normalizeLanguageList(current.language || "")
        .filter((item) => item.toLowerCase() !== languageName.toLowerCase())
        .join(", "),
    }));
  };

  const handleCreateLanguage = async () => {
    const nextLanguage = languageInput.trim();
    if (!nextLanguage) {
      return;
    }

    const exists = languages.find((item) => item.language_name.toLowerCase() === nextLanguage.toLowerCase());
    if (exists) {
      appendGuideLanguage(exists.language_name);
      setForm((current) => ({ ...current, language_ref: exists.id }));
      return;
    }

    try {
      const createdLanguage = await createLanguage({ language_name: nextLanguage });
      setLanguages((current) => [createdLanguage, ...current]);
      setForm((current) => ({
        ...current,
        language_ref: createdLanguage.id,
      }));
      appendGuideLanguage(createdLanguage.language_name);
      setMessageType("success");
      setMessage("Yangi til qo'shildi.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Til qo'shishda xatolik.");
    }
  };

  const handleCreateFeature = async () => {
    const nextFeature = featureInput.trim();
    if (!nextFeature) {
      return;
    }

    const exists = features.find((item) => item.turi.toLowerCase() === nextFeature.toLowerCase());
    if (exists) {
      setFeatureInput("");
      setForm((current) => {
        const currentValue = current.xususiyat;
        if (Array.isArray(currentValue)) {
          return { ...current, xususiyat: [...new Set([...currentValue, exists.id])] };
        }
        return { ...current, xususiyat: exists.id };
      });
      return;
    }

    try {
      const createdFeature = await createFeature({ turi: nextFeature });
      setFeatures((current) => [createdFeature, ...current]);
      setFeatureInput("");
      setForm((current) => {
        const currentValue = current.xususiyat;
        if (Array.isArray(currentValue)) {
          return { ...current, xususiyat: [...new Set([...currentValue, createdFeature.id])] };
        }
        return { ...current, xususiyat: createdFeature.id };
      });
      setMessageType("success");
      setMessage("Yangi xususiyat qo'shildi.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Xususiyat qo'shishda xatolik.");
    }
  };

  const syncUploadedImagesFromItem = (item, currentConfig) => {
    if (!currentConfig?.imageField) {
      setUploadedImageItems([]);
      return;
    }

    if (currentConfig.directUpload) {
      if (item?.image) {
        setUploadedImageItems([
          {
            id: "direct-image",
            title: "Profil rasmi",
          },
        ]);
        return;
      }

      setUploadedImageItems([]);
      return;
    }

    if (currentConfig.imageMode === "multiple") {
      const nextItems = Array.isArray(item?.images_detail)
        ? item.images_detail.map((entry) => ({
            id: entry.id,
            title: entry.title || `Rasm ${entry.id}`,
          }))
        : [];
      setUploadedImageItems(nextItems);
      return;
    }

    if (item?.image_detail?.id) {
      setUploadedImageItems([
        {
          id: item.image_detail.id,
          title: item.image_detail.title || `Rasm ${item.image_detail.id}`,
        },
      ]);
      return;
    }

    setUploadedImageItems([]);
  };

  const handleImageUpload = async (event) => {
    if (!config?.imageField) {
      return;
    }

    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    setIsUploadingImages(true);
    setMessage("");

    try {
      if (config.directUpload) {
        const [firstFile] = files;
        setForm((current) => ({
          ...current,
          [config.imageField]: firstFile,
        }));
        setUploadedImageItems([
          {
            id: "direct-upload",
            title: firstFile.name,
          },
        ]);
        setMessageType("success");
        setMessage("Rasm tayyorlandi.");
        return;
      }

      const uploaded = await Promise.all(
        files.map((file) => uploadImage(file, file.name.replace(/\.[^.]+$/, ""))),
      );

      if (config.imageMode === "multiple") {
        setForm((current) => ({
          ...current,
          [config.imageField]: [
            ...(Array.isArray(current[config.imageField]) ? current[config.imageField] : []),
            ...uploaded.map((item) => item.id),
          ],
        }));
        setUploadedImageItems((current) => [
          ...current,
          ...uploaded.map((item) => ({ id: item.id, title: item.title || `Rasm ${item.id}` })),
        ]);
      } else {
        const [firstImage] = uploaded;
        setForm((current) => ({
          ...current,
          [config.imageField]: firstImage.id,
        }));
        setUploadedImageItems([{ id: firstImage.id, title: firstImage.title || `Rasm ${firstImage.id}` }]);
      }

      setMessageType("success");
      setMessage("Rasm yuklandi.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Rasm yuklashda xatolik.");
    } finally {
      setIsUploadingImages(false);
      event.target.value = "";
    }
  };

  const handleRemoveUploadedImage = (id) => {
    if (!config?.imageField) {
      return;
    }

    if (config.directUpload) {
      setForm((current) => ({
        ...current,
        [config.imageField]: "",
      }));
      setUploadedImageItems([]);
      return;
    }

    if (config.imageMode === "multiple") {
      setForm((current) => ({
        ...current,
        [config.imageField]: (Array.isArray(current[config.imageField]) ? current[config.imageField] : []).filter(
          (itemId) => itemId !== id,
        ),
      }));
      setUploadedImageItems((current) => current.filter((item) => item.id !== id));
      return;
    }

    setForm((current) => ({
      ...current,
      [config.imageField]: "",
    }));
    setUploadedImageItems([]);
  };

  const syncUploadedDishImagesFromItem = (item) => {
    const nextItems = Array.isArray(item?.images_detail)
      ? item.images_detail.map((entry) => ({
          id: entry.id,
          title: entry.title || `Rasm ${entry.id}`,
        }))
      : [];
    setUploadedDishImageItems(nextItems);
  };

  const handleDishImageUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    setIsUploadingDishImages(true);
    setDishMessage("");

    try {
      const uploaded = await Promise.all(
        files.map((file) => uploadImage(file, file.name.replace(/\.[^.]+$/, ""))),
      );

      setDishForm((current) => ({
        ...current,
        images: [...(Array.isArray(current.images) ? current.images : []), ...uploaded.map((item) => item.id)],
      }));
      setUploadedDishImageItems((current) => [
        ...current,
        ...uploaded.map((item) => ({ id: item.id, title: item.title || `Rasm ${item.id}` })),
      ]);
      setDishMessageType("success");
      setDishMessage("Taom rasmi yuklandi.");
    } catch (error) {
      setDishMessageType("error");
      setDishMessage(error.message || "Taom rasmini yuklashda xatolik.");
    } finally {
      setIsUploadingDishImages(false);
      event.target.value = "";
    }
  };

  const handleRemoveDishImage = (id) => {
    setDishForm((current) => ({
      ...current,
      images: (Array.isArray(current.images) ? current.images : []).filter((itemId) => itemId !== id),
    }));
    setUploadedDishImageItems((current) => current.filter((item) => item.id !== id));
  };

  const handleAccountChange = (event) => {
    const { name, value } = event.target;
    setAccountForm((current) => ({ ...current, [name]: value }));
  };

  const handleAccountSave = async (event) => {
    event.preventDefault();
    setIsSavingAccount(true);
    setAccountMessage("");

    try {
      const payload = Object.fromEntries(
        Object.entries(accountForm).filter(([, value]) => value !== ""),
      );
      const updatedUser = await updateCurrentUser(payload);
      setUser(updatedUser);
      setAccountForm({
        username: updatedUser.username || "",
        first_name: updatedUser.first_name || "",
        last_name: updatedUser.last_name || "",
        email: updatedUser.email || "",
        password: "",
      });
      window.localStorage.setItem("visit-auth-username", updatedUser.username || "");
      window.dispatchEvent(new Event("visit-auth-changed"));
      setAccountMessageType("success");
      setAccountMessage("Profil ma'lumotlari saqlandi.");
    } catch (error) {
      setAccountMessageType("error");
      setAccountMessage(error.message || "Profilni saqlashda xatolik.");
    } finally {
      setIsSavingAccount(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!config) {
      return;
    }

    setIsSavingProfile(true);
    setMessage("");

    try {
      const payloadEntries = Object.entries(form)
        .map(([key, value]) => [key, key === "kunlar" ? normalizeCheckboxValues(value).join(",") : value])
        .filter(([key, value]) => {
          if (config.directUpload && key === config.imageField && value && !(value instanceof File)) {
            return false;
          }

          return value !== "" && (!Array.isArray(value) || value.length > 0);
        });
      const payload = config.directUpload
        ? payloadEntries.reduce((formData, [key, value]) => {
            if (value instanceof File) {
              formData.append(key, value);
            } else if (Array.isArray(value)) {
              value.forEach((entry) => formData.append(key, entry));
            } else {
              formData.append(key, value);
            }
            return formData;
          }, new FormData())
        : Object.fromEntries(payloadEntries);
      const currentItem = config.single ? items[0] : items.find((item) => item.id === editingItemId) || null;
      const saved = currentItem
        ? await updateOwnedResource(config.resource, currentItem.id, payload)
        : await createOwnedResource(config.resource, payload);
      setItems((current) =>
        config.single
          ? [saved]
          : currentItem
            ? current.map((item) => (item.id === saved.id ? saved : item))
            : [saved, ...current],
      );
      if (config.single) {
        setForm((current) => ({
          ...current,
          ...saved,
        }));
        syncUploadedImagesFromItem(saved, config);
      } else {
        resetResourceForm();
      }
      setMessageType("success");
      setMessage(config.single ? "Profil saqlandi." : currentItem ? "Obyekt tahrirlandi." : "Saqlandi.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "Saqlashda xatolik.");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDelete = async (id) => {
    if (!config) {
      return;
    }

    try {
      await deleteOwnedResource(config.resource, id);
      setItems((current) => current.filter((item) => item.id !== id));
      if (editingItemId === id) {
        resetResourceForm();
      }
      setMessageType("success");
      setMessage("O'chirildi.");
    } catch (error) {
      setMessageType("error");
      setMessage(error.message || "O'chirishda xatolik.");
    }
  };

  const handleEdit = (item) => {
    if (!config) {
      return;
    }

    setEditingItemId(item.id);
    setForm({
      ...buildInitialForm(config.fields),
      ...item,
      kunlar: normalizeCheckboxValues(item.kunlar),
    });
    setLanguageInput("");
    syncUploadedImagesFromItem(item, config);
    setMessage("");
  };

  const handleDishEdit = (item) => {
    setEditingDishId(item.id);
    setDishForm({
      restoran: item.restoran || "",
      nomi: item.nomi || "",
      tavsif: item.tavsif || "",
      narx: item.narx || "",
      category: item.category || "",
      images: Array.isArray(item.images) ? item.images : [],
    });
    syncUploadedDishImagesFromItem(item);
    setDishMessage("");
  };

  const handleDishDelete = async (id) => {
    try {
      await deleteOwnedResource("taomlar", id);
      setDishItems((current) => current.filter((item) => item.id !== id));
      if (editingDishId === id) {
        resetDishForm();
      }
      setDishMessageType("success");
      setDishMessage("Taom o'chirildi.");
    } catch (error) {
      setDishMessageType("error");
      setDishMessage(error.message || "Taomni o'chirishda xatolik.");
    }
  };

  const handleDishSave = async (event) => {
    event.preventDefault();
    setIsSavingDish(true);
    setDishMessage("");

    try {
      const payload = Object.fromEntries(Object.entries(dishForm).filter(([, value]) => value !== ""));
      const saved = editingDishId
        ? await updateOwnedResource("taomlar", editingDishId, payload)
        : await createOwnedResource("taomlar", payload);

      setDishItems((current) =>
        editingDishId ? current.map((item) => (item.id === saved.id ? saved : item)) : [saved, ...current],
      );
      resetDishForm();
      setDishMessageType("success");
      setDishMessage(editingDishId ? "Taom tahrirlandi." : "Taom saqlandi.");
    } catch (error) {
      setDishMessageType("error");
      setDishMessage(error.message || "Taomni saqlashda xatolik.");
    } finally {
      setIsSavingDish(false);
    }
  };

  return (
    <AppShell navMode="region">
      <section className="profile-page">
        <div className="profile-header">
          <p className="eyebrow">Shaxsiy kabinet</p>
          <h1>{config?.title || "Profil"}</h1>
          <p>
            {config?.description ||
              "Siz oddiy foydalanuvchisiz. Bu sahifada hozircha role asosida boshqaruv yo'q."}
          </p>
        </div>

        {status === "loading" && <p className="empty-note">Yuklanmoqda...</p>}
        {status === "error" && <p className="form-message error">{message}</p>}

        {status === "ready" && user && (
          <div className="profile-grid">
            <form className="profile-panel profile-form" onSubmit={handleAccountSave}>
              <h2>Hisob ma'lumotlari</h2>
              <div className="profile-form-grid compact">
                <label>
                  Username
                  <input name="username" value={accountForm.username} onChange={handleAccountChange} required />
                </label>
                <label>
                  Ism
                  <input name="first_name" value={accountForm.first_name} onChange={handleAccountChange} />
                </label>
                <label>
                  Familiya
                  <input name="last_name" value={accountForm.last_name} onChange={handleAccountChange} />
                </label>
                <label>
                  Email
                  <input type="email" name="email" value={accountForm.email} onChange={handleAccountChange} />
                </label>
                <label className="span-2">
                  Yangi parol
                  <input
                    type="password"
                    name="password"
                    value={accountForm.password}
                    onChange={handleAccountChange}
                    placeholder="O'zgartirmasangiz bo'sh qoldiring"
                  />
                </label>
              </div>
              <button type="submit" className="button button-primary" disabled={isSavingAccount}>
                {isSavingAccount ? "Saqlanmoqda..." : "Profilni saqlash"}
              </button>
              {accountMessage && <p className={`form-message ${accountMessageType}`}>{accountMessage}</p>}
            </form>

            <div className="profile-panel">
              <h2>Hisob ko'rinishi</h2>
              <div className="facts-grid">
                <div className="fact-card">
                  <span>Username</span>
                  <strong>{user.username}</strong>
                </div>
                <div className="fact-card">
                  <span>Role</span>
                  <strong>{user.role}</strong>
                </div>
                <div className="fact-card">
                  <span>Ism</span>
                  <strong>{[user.first_name, user.last_name].filter(Boolean).join(" ") || "-"}</strong>
                </div>
                <div className="fact-card">
                  <span>Email</span>
                  <strong>{user.email || "-"}</strong>
                </div>
                <div className="fact-card">
                  <span>Ro'yxatdan o'tgan sana</span>
                  <strong>{user.date_joined ? new Date(user.date_joined).toLocaleString() : "-"}</strong>
                </div>
                <div className="fact-card">
                  <span>Oxirgi login</span>
                  <strong>{user.last_login ? new Date(user.last_login).toLocaleString() : "-"}</strong>
                </div>
              </div>
            </div>

            {config && (
              <>
                <form className="profile-panel profile-form profile-panel-wide" onSubmit={handleCreate}>
                  <h2>{config.sectionTitle || (config.single ? "Profilni to'ldirish" : "Asosiy ma'lumotlar")}</h2>
                  <p className="profile-section-copy">
                    {config.single
                      ? "Profilingizni bir xil standartda to'ldiring va yangilab boring."
                      : editingItemId
                        ? "Quyidagi maydonlarni yangilab saqlang."
                        : "Quyidagi maydonlarni to'ldirib yangi obyekt yarating."}
                  </p>
                  <div className="profile-form-grid">
                    {config.fields.map((field) => (
                      <label
                        key={field.name}
                        className={[
                          field.type === "textarea" ? "span-3" : "",
                          field.type === "checkbox-group" ? "profile-field-panel" : "",
                          field.type === "multiselect" ? "profile-field-panel" : "",
                        ].filter(Boolean).join(" ")}
                      >
                        {field.label}
                        {field.type === "textarea" ? (
                          <textarea
                            name={field.name}
                            value={form[field.name] || ""}
                            onChange={handleChange}
                            required={field.required}
                            placeholder={field.placeholder}
                          />
                        ) : field.type === "checkbox-group" ? (
                          <div className="profile-checkbox-group">
                            {weekDays.map((day) => (
                              <label key={day.value} className="profile-checkbox-option">
                                <input
                                  type="checkbox"
                                  checked={normalizeCheckboxValues(form[field.name]).includes(day.value)}
                                  onChange={(event) => handleCheckboxGroupChange(field.name, day.value, event.target.checked)}
                                />
                                <span>{day.label}</span>
                              </label>
                            ))}
                          </div>
                        ) : field.type === "multiselect" ? (
                          <div className="profile-choice-list" role="group" aria-label={field.label}>
                            {getOptionList(field.optionsKey).map((option) => (
                              <label key={option.id} className="profile-choice-chip">
                                <input
                                  type="checkbox"
                                  checked={Array.isArray(form[field.name]) && form[field.name].includes(option.id)}
                                  onChange={(event) => handleMultiSelectToggle(field.name, option.id, event.target.checked)}
                                />
                                <span>{getOptionLabel(option, field.optionsKey)}</span>
                              </label>
                            ))}
                          </div>
                        ) : field.type === "select" ? (
                          <select
                            name={field.name}
                            value={form[field.name] || ""}
                            onChange={handleChange}
                            required={field.required}
                          >
                            <option value="">Tanlang</option>
                            {getOptionList(field.optionsKey).map((option) => (
                              <option key={option.id} value={option.id}>
                                {getOptionLabel(option, field.optionsKey)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type || "text"}
                            name={field.name}
                            value={form[field.name] || ""}
                            onChange={handleChange}
                            required={field.required}
                            placeholder={field.placeholder}
                          />
                        )}
                      </label>
                    ))}

                    {config.fields.some((field) => field.optionsKey === "features") && (
                      <>
                        <label className="span-2 profile-field-panel">
                          Yangi xususiyat
                          <input
                            type="text"
                            value={featureInput}
                            onChange={(event) => setFeatureInput(event.target.value)}
                            placeholder="Masalan: Wi-Fi"
                          />
                        </label>
                        <div className="profile-language-actions profile-inline-action span-1">
                          <button type="button" className="button button-dark small" onClick={handleCreateFeature}>
                            Xususiyat qo'shish
                          </button>
                        </div>
                      </>
                    )}

                    {user.role === "GUIDE" && (
                      <>
                        <label>
                          Asosiy til
                          <select name="language_ref" value={form.language_ref || ""} onChange={handleChange}>
                            <option value="">Tanlang</option>
                            {languages.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.language_name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="span-2">
                          Biladigan tillar
                          <input
                            type="text"
                            value={languageInput}
                            onChange={(event) => setLanguageInput(event.target.value)}
                            placeholder="Masalan: English"
                          />
                        </label>
                        <div className="profile-language-actions span-3">
                          <button type="button" className="button button-ghost small" onClick={() => appendGuideLanguage(languageInput)}>
                            Tilni qo'shish
                          </button>
                          <button type="button" className="button button-dark small" onClick={handleCreateLanguage}>
                            Yangi til yaratish
                          </button>
                        </div>
                        {normalizeLanguageList(form.language || "").length > 0 && (
                          <div className="profile-language-list span-3">
                            {normalizeLanguageList(form.language || "").map((item) => (
                              <button
                                key={item}
                                type="button"
                                className="profile-language-chip"
                                onClick={() => removeGuideLanguage(item)}
                              >
                                {item} x
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {config.imageField && (
                    <div className="profile-upload-block">
                      <label>
                        {config.uploadLabel || (config.imageMode === "multiple" ? "Obyekt rasmlari" : "Obyekt rasmi")}
                        <input
                          type="file"
                          accept="image/*"
                          multiple={config.imageMode === "multiple"}
                          onChange={handleImageUpload}
                        />
                      </label>
                      {isUploadingImages && <p className="empty-note">Rasm yuklanmoqda...</p>}
                      {uploadedImageItems.length > 0 && (
                        <div className="profile-language-list">
                          {uploadedImageItems.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              className="profile-language-chip"
                              onClick={() => handleRemoveUploadedImage(item.id)}
                            >
                              {item.title} x
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="profile-language-actions">
                    <button type="submit" className="button button-primary" disabled={isSavingProfile}>
                      {isSavingProfile ? "Saqlanmoqda..." : editingItemId ? "Tahrirlashni saqlash" : "Saqlash"}
                    </button>
                    {!config.single && (
                      <button type="button" className="button button-ghost" onClick={resetResourceForm}>
                        Tozalash
                      </button>
                    )}
                  </div>
                  {message && <p className={`form-message ${messageType}`}>{message}</p>}
                </form>

                <div className="profile-panel">
                  <h2>{config.listTitle || "Mening obyektlarim"}</h2>
                  <p className="profile-section-copy">Barcha profillar va obyektlar bir xil preview formatida ko'rsatiladi.</p>
                  {items.length > 0 ? (
                    <div className="profile-items">
                      {items.map((item) => (
                        <article className="profile-item-card" key={item.id}>
                          <div className="profile-item-copy">
                            <h3>{item.title || item.username || "Profil"}</h3>
                            <p>{getItemSummary(item)}</p>
                            {getItemMeta(item).length > 0 && (
                              <div className="profile-item-meta">
                                {getItemMeta(item).map((entry) => (
                                  <span key={`${item.id}-${entry}`} className="profile-item-chip">
                                    {entry}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="profile-item-actions">
                            <button type="button" className="button button-dark small" onClick={() => handleEdit(item)}>
                              Tahrirlash
                            </button>
                            {!config.single && (
                              <button type="button" className="button button-ghost small" onClick={() => handleDelete(item.id)}>
                                O'chirish
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-note">{config.emptyText || "Hozircha ma'lumot yo'q."}</p>
                  )}
                </div>

                {user.role === "RESTAURANT_OWNER" && (
                  <>
                    <form className="profile-panel profile-form profile-panel-wide" onSubmit={handleDishSave}>
                      <h2>{editingDishId ? "Taomni tahrirlash" : "Taom qo'shish"}</h2>
                      <div className="profile-form-grid">
                        <label>
                          Restoran
                          <select name="restoran" value={dishForm.restoran} onChange={handleDishChange} required>
                            <option value="">Tanlang</option>
                            {items.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Nomi
                          <input name="nomi" value={dishForm.nomi} onChange={handleDishChange} required />
                        </label>
                        <label>
                          Kategoriya
                          <input name="category" value={dishForm.category} onChange={handleDishChange} />
                        </label>
                        <label className="span-2">
                          Narx
                          <input type="number" step="0.01" name="narx" value={dishForm.narx} onChange={handleDishChange} />
                        </label>
                        <label className="span-3">
                          Tavsif
                          <textarea name="tavsif" value={dishForm.tavsif} onChange={handleDishChange} />
                        </label>
                      </div>

                      <div className="profile-upload-block">
                        <label>
                          Taom rasmlari
                          <input type="file" accept="image/*" multiple onChange={handleDishImageUpload} />
                        </label>
                        {isUploadingDishImages && <p className="empty-note">Taom rasmlari yuklanmoqda...</p>}
                        {uploadedDishImageItems.length > 0 && (
                          <div className="profile-language-list">
                            {uploadedDishImageItems.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                className="profile-language-chip"
                                onClick={() => handleRemoveDishImage(item.id)}
                              >
                                {item.title} x
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="profile-language-actions">
                        <button type="submit" className="button button-primary" disabled={isSavingDish}>
                          {isSavingDish ? "Saqlanmoqda..." : editingDishId ? "Taomni saqlash" : "Taom qo'shish"}
                        </button>
                        <button type="button" className="button button-ghost" onClick={resetDishForm}>
                          Tozalash
                        </button>
                      </div>
                      {dishMessage && <p className={`form-message ${dishMessageType}`}>{dishMessage}</p>}
                    </form>

                    <div className="profile-panel">
                      <h2>Mening taomlarim</h2>
                      {dishItems.length > 0 ? (
                        <div className="profile-items">
                          {dishItems.map((item) => {
                            const restaurant = items.find((entry) => entry.id === item.restoran);
                            return (
                              <article className="profile-item-card" key={item.id}>
                                <div>
                                  <h3>{item.nomi}</h3>
                                  <p>{item.tavsif || restaurant?.title || "-"}</p>
                                  <p>
                                    {(restaurant?.title || "Restoran topilmadi")}
                                    {item.narx ? ` • ${item.narx} so'm` : ""}
                                  </p>
                                </div>
                                <div className="profile-item-actions">
                                  <button type="button" className="button button-dark small" onClick={() => handleDishEdit(item)}>
                                    Tahrirlash
                                  </button>
                                  <button type="button" className="button button-ghost small" onClick={() => handleDishDelete(item.id)}>
                                    O'chirish
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="empty-note">Hozircha taom qo'shilmagan.</p>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </section>
    </AppShell>
  );
}

export default ProfilePage;
