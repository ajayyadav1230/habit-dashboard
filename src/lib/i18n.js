import en from "../locales/en.json";
import hi from "../locales/hi.json";
import es from "../locales/es.json";
import de from "../locales/de.json";
import fr from "../locales/fr.json";
import pt from "../locales/pt.json";
import zh from "../locales/zh.json";
import ja from "../locales/ja.json";
import ar from "../locales/ar.json";
import ru from "../locales/ru.json";

const TRANSLATIONS = { en, hi, es, de, fr, pt, zh, ja, ar, ru };

export function t(key, localeCode = "en") {
  const code = (localeCode || "en").toLowerCase();
  const translationsForLocale = TRANSLATIONS[code] || TRANSLATIONS.en;
  return translationsForLocale[key] || TRANSLATIONS.en[key] || key;
}
