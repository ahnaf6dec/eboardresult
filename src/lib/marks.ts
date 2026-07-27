import { useEffect, useState } from 'react';
import { request } from './api';

export type MarksConfig = {
  enabled: boolean;
  totalMarksBySubject?: Record<string, number>;
};

const STORAGE_KEY = 'ssc:marksConfig';
const DEFAULT_CONFIG: MarksConfig = {
  enabled: true,
  totalMarksBySubject: {}
};

type Listener = (value: MarksConfig) => void;
const listeners = new Set<Listener>();

function normalizeConfig(value: unknown): MarksConfig {
  if (!value || typeof value !== 'object') {
    return { ...DEFAULT_CONFIG };
  }

  const source = value as Record<string, unknown>;
  const enabled = typeof source.enabled === 'boolean' ? source.enabled : DEFAULT_CONFIG.enabled;
  const totalMarksBySubject =
    source.totalMarksBySubject && typeof source.totalMarksBySubject === 'object'
      ? (source.totalMarksBySubject as Record<string, number>)
      : {};

  return {
    enabled,
    totalMarksBySubject
  };
}

function readCache(): MarksConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_CONFIG };
    }
    return normalizeConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

function writeCache(value: MarksConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // ignore storage errors in private mode
  }
}

let current = readCache();

function emit(value: MarksConfig): void {
  current = value;
  writeCache(value);
  listeners.forEach((listener) => listener(value));
}

export function getMarksConfigSnapshot(): MarksConfig {
  return current;
}

export async function refreshMarksConfig(): Promise<MarksConfig> {
  try {
    const payload = await request<{
      ok?: boolean;
      data?: unknown;
      marksConfig?: unknown;
      enabled?: boolean;
      totalMarksBySubject?: Record<string, number>;
    }>('/admin/api/system/marks-config');

    const normalized = normalizeConfig(payload.data ?? payload.marksConfig ?? payload);
    emit(normalized);
    return normalized;
  } catch {
    return current;
  }
}

export async function updateMarksConfig(nextValue: MarksConfig): Promise<MarksConfig> {
  const normalized = normalizeConfig(nextValue);
  emit(normalized);

  try {
    const payload = await request<{
      ok?: boolean;
      data?: unknown;
      marksConfig?: unknown;
      enabled?: boolean;
      totalMarksBySubject?: Record<string, number>;
    }>('/admin/api/system/marks-config', {
      method: 'POST',
      body: JSON.stringify(normalized)
    });

    const persisted = normalizeConfig(payload.data ?? payload.marksConfig ?? payload);
    emit(persisted);
    return persisted;
  } catch {
    return normalized;
  }
}

export function useMarksConfig(): MarksConfig {
  const [value, setValue] = useState(current);

  useEffect(() => {
    const listener: Listener = (next) => setValue(next);
    listeners.add(listener);
    setValue(current);
    void refreshMarksConfig();
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return value;
}

export function isMarksVisible(config?: MarksConfig | null): boolean {
  return Boolean(config?.enabled ?? true);
}
