// =============================================================================
// 平台适配层：存储抽象。
// 当前实现为 Web localStorage；迁移抖音小游戏时只需注入基于 tt.* 的适配器，
// 上层（store / engine）不感知任何平台差异。
// =============================================================================

export interface StorageAdapter {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

export const STORAGE_KEYS = {
  meta: 'mvr_meta_v1',
  settings: 'mvr_settings_v1',
} as const;

/** 内存兜底（隐私模式 / SSR / localStorage 被禁用时） */
export const memoryStorage: StorageAdapter = {
  get<T>(key: string): T | null {
    const raw = memoryStorageBacking[key];
    if (raw === undefined) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    memoryStorageBacking[key] = JSON.stringify(value);
  },
  remove(key: string): void {
    delete memoryStorageBacking[key];
  },
};

const memoryStorageBacking: Record<string, string> = {};

/** Web 实现：带 try/catch，任何异常都静默降级，不影响游戏流程 */
export const webStorage: StorageAdapter = {
  get<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 配额溢出或被禁用：忽略 */
    }
  },
  remove(key: string): void {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

/**
 * 预留：抖音小游戏 tt.* 桥接。
 * 迁移时调用 setStorageAdapter(createDouyinStorage(tt)) 即可。
 */
export function createDouyinStorage(tt: {
  getStorageSync(key: string): unknown;
  setStorageSync(key: string, value: unknown): void;
  removeStorageSync(key: string): void;
}): StorageAdapter {
  return {
    get<T>(key: string): T | null {
      try {
        const raw = tt.getStorageSync(key);
        if (raw === undefined || raw === null || raw === '') return null;
        return typeof raw === 'string' ? (JSON.parse(raw) as T) : (raw as T);
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T): void {
      try {
        tt.setStorageSync(key, JSON.stringify(value));
      } catch {
        /* ignore */
      }
    },
    remove(key: string): void {
      try {
        tt.removeStorageSync(key);
      } catch {
        /* ignore */
      }
    },
  };
}

let activeStorage: StorageAdapter = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
  ? webStorage
  : memoryStorage;

export function getStorage(): StorageAdapter {
  return activeStorage;
}

export function setStorageAdapter(adapter: StorageAdapter): void {
  activeStorage = adapter;
}
