import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import fr from "./locales/fr.json";
import de from "./locales/de.json";
import jp from "./locales/jp.json";
import vi from "./locales/vi.json";
import AsyncStorage from "@react-native-async-storage/async-storage";

const resources = {
  en: {
    translation: en,
  },
  fr: {
    translation: fr,
  },
  de: {
    translation: de,
  },
  jp: {
    translation: jp,
  },
  vi: {
    translation: vi,
  },
};

const LANGUAGE_KEY = "LANGUAGE";
const DEFAULT_LANGUAGE = "vi";

const languageDetector = {
  type: "languageDetector",
  async: true,
  init: () => {},
  detect: async function (callback) {
    const language = await AsyncStorage.getItem(LANGUAGE_KEY);
    callback(language || DEFAULT_LANGUAGE);
  },
  cacheUserLanguage: async function (language) {
    try {
      await AsyncStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {}
  },
};

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "vi",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
