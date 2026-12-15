import { viDictionary } from './vi';
import type { StatusDomain, StatusDomainMap } from '@/shared/lib/status';

export type SupportedLocale = 'vi-VN' | 'en-US';

let activeLocale: SupportedLocale = 'vi-VN';

export function getLocale(): SupportedLocale {
  return activeLocale;
}

export function setLocale(locale: SupportedLocale): void {
  activeLocale = locale;
}

export function getStatusLabel<D extends StatusDomain>(
  domain: D,
  value: StatusDomainMap[D],
): string {
  const domainDict = viDictionary.status[domain] as Record<string, string>;
  return domainDict[value] ?? value;
}

export { viDictionary };
