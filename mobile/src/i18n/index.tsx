import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { storage } from '@/auth/storage';
import { en } from './en';
import { ky } from './ky';
import { Dict, ru } from './ru';

export type Lang = 'ru' | 'ky' | 'en';

export const LANGS: { key: Lang; label: string }[] = [
  { key: 'ky', label: 'Кыргызча' },
  { key: 'ru', label: 'Русский' },
  { key: 'en', label: 'English' },
];

const dicts: Record<Lang, Dict> = { ru, ky, en };

type I18n = { t: Dict; lang: Lang; setLang: (l: Lang) => void };

const I18nContext = createContext<I18n>({ t: ru, lang: 'ru', setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ru');

  useEffect(() => {
    storage.get('lang').then((saved) => {
      if (saved === 'ru' || saved === 'ky' || saved === 'en') setLangState(saved);
    });
  }, []);

  function setLang(l: Lang) {
    setLangState(l);
    storage.set('lang', l);
  }

  return <I18nContext.Provider value={{ t: dicts[lang], lang, setLang }}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext);
}
