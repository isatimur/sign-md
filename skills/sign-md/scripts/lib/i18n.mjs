// The few words the engine writes itself. Day and month names come from Intl,
// so they work in every locale; these labels cover the common languages, and
// the document's "labels" field overrides any of them.

const WORDS = {
  en: { closed: 'Closed', holidays: 'Special days', backAt: 'Back at', network: 'Network', password: 'Password', open: 'Open network', scan: 'Scan to join' },
  pt: { closed: 'Fechado', holidays: 'Dias especiais', backAt: 'Voltamos às', network: 'Rede', password: 'Palavra-passe', open: 'Rede aberta', scan: 'Leia o código para entrar' },
  'pt-br': { password: 'Senha' },
  es: { closed: 'Cerrado', holidays: 'Días especiales', backAt: 'Volvemos a las', network: 'Red', password: 'Contraseña', open: 'Red abierta', scan: 'Escanea para conectarte' },
  fr: { closed: 'Fermé', holidays: 'Jours spéciaux', backAt: 'De retour à', network: 'Réseau', password: 'Mot de passe', open: 'Réseau ouvert', scan: 'Scannez pour vous connecter' },
  de: { closed: 'Geschlossen', holidays: 'Besondere Tage', backAt: 'Zurück um', network: 'Netzwerk', password: 'Passwort', open: 'Offenes Netzwerk', scan: 'Zum Verbinden scannen' },
  it: { closed: 'Chiuso', holidays: 'Giorni speciali', backAt: 'Torniamo alle', network: 'Rete', password: 'Password', open: 'Rete aperta', scan: 'Inquadra per connetterti' },
  nl: { closed: 'Gesloten', holidays: 'Bijzondere dagen', backAt: 'Terug om', network: 'Netwerk', password: 'Wachtwoord', open: 'Open netwerk', scan: 'Scan om te verbinden' },
  ar: { closed: 'مغلق', holidays: 'أيام خاصة', backAt: 'نعود الساعة', network: 'الشبكة', password: 'كلمة المرور', open: 'شبكة مفتوحة', scan: 'امسح الرمز للاتصال' },
};

export const LABEL_KEYS = Object.keys(WORDS.en);

/** The label set for a language tag, with the document's overrides on top. */
export function labelsFor(lang = 'en', overrides = {}) {
  const tag = String(lang).toLowerCase();
  const base = tag.split('-')[0];
  return { ...WORDS.en, ...(WORDS[base] || {}), ...(WORDS[tag] || {}), ...overrides };
}
