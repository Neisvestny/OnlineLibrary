import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

function parseParamValue<T>(param: string): T {
  if (param.startsWith('{') || param.startsWith('[') || param.startsWith('"')) {
    try {
      return JSON.parse(decodeURIComponent(param)) as T;
    } catch {
      return param as unknown as T;
    }
  }

  if (/^-?\d+(\.\d+)?$/.test(param)) {
    const num = Number(param);
    if (!Number.isNaN(num)) {
      return num as unknown as T;
    }
  }

  return param as unknown as T;
}

function encodeParamValue(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }
  return encodeURIComponent(JSON.stringify(value));
}

function applyParamUpdate(
  params: URLSearchParams,
  key: string,
  value: unknown,
  defaultValue: unknown,
): void {
  const isDefault =
    value === defaultValue ||
    value === '' ||
    value === 0 ||
    value === null ||
    value === undefined;

  if (isDefault) {
    params.delete(key);
  } else {
    params.set(key, encodeParamValue(value));
  }
}

export function useUrlState<T>(key: string, defaultValue: T) {
  const [searchParams, setSearchParams] = useSearchParams();

  const value = useMemo(() => {
    const param = searchParams.get(key);
    if (param === null) {
      return defaultValue;
    }
    return parseParamValue<T>(param);
  }, [searchParams, key, defaultValue]);

  const setValue = useCallback(
    (newValue: T) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          applyParamUpdate(next, key, newValue, defaultValue);
          return next;
        },
        { replace: true },
      );
    },
    [key, defaultValue, setSearchParams],
  );

  return [value, setValue] as const;
}

export function useUrlPatch() {
  const [, setSearchParams] = useSearchParams();

  return useCallback(
    (updates: Record<string, unknown>, defaults: Record<string, unknown>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            applyParamUpdate(next, key, value, defaults[key]);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );
}
