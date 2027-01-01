export type TextDirection = 'ltr' | 'rtl';

export interface LanguageManifestItem {
  code: string;
  englishName: string;
  nativeName: string;
  dir: TextDirection;
}

export interface LanguageManifest {
  defaultCode: string;
  total: number;
  languages: LanguageManifestItem[];
}
