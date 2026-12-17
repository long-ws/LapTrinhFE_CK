const HIDDEN_STORAGE_KEY = 'connectchat:hidden-conversations';
const REMOVED_STORAGE_KEY = 'connectchat:removed-conversations';

function readIds(storageKey: string): string[] {
  try {
    const rawValue = localStorage.getItem(storageKey);
    if (rawValue === null) {
      return [];
    }
    const parsedValue: unknown = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) {
      return [];
    }
    return parsedValue.filter(
      (value): value is string => typeof value === 'string',
    );
  } catch {
    return [];
  }
}

function writeIds(storageKey: string, ids: string[]): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ids));
  } catch {
    // Bỏ qua khi trình duyệt chặn lưu trữ (chế độ riêng tư / hết dung lượng).
  }
}

export function loadHiddenConversationIds(): string[] {
  return readIds(HIDDEN_STORAGE_KEY);
}

export function saveHiddenConversationIds(ids: string[]): void {
  writeIds(HIDDEN_STORAGE_KEY, ids);
}

export function loadRemovedConversationIds(): string[] {
  return readIds(REMOVED_STORAGE_KEY);
}

export function saveRemovedConversationIds(ids: string[]): void {
  writeIds(REMOVED_STORAGE_KEY, ids);
}
