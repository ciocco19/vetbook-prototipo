// Guarda o estado do protótipo no próprio aparelho (localStorage), sem servidor.
import {useEffect, useState} from 'react';

const PREFIX = 'vetbook:v1:';

function read<T>(key: string, initial: T, valid: (v: unknown) => v is T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return initial;
    const value: unknown = JSON.parse(raw);
    return valid(value) ? value : initial;
  } catch {
    return initial; // armazenamento bloqueado ou dado corrompido
  }
}

export function useStored<T>(key: string, initial: T, valid: (v: unknown) => v is T) {
  const [value, set] = useState<T>(() => read(key, initial, valid));
  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // sem espaço ou modo privado: o app segue funcionando só na memória
    }
  }, [key, value]);
  return [value, set] as const;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
export const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
export const isTextMap = (v: unknown): v is Record<string, string> => isObject(v) && Object.values(v).every(x => typeof x === 'string');
export const isNumberMap = (v: unknown): v is Record<string, number> => isObject(v) && Object.values(v).every(x => typeof x === 'number');
