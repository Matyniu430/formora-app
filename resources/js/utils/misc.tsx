import { InputProps } from "@/components/ui/input";
import { dishOptionInputs } from "@/data/diet";
import { UpdateDropdownListProps } from "@/types";

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeoutId: ReturnType<typeof setTimeout>;

  const debounced = (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };

  debounced.cancel = () => {
    clearTimeout(timeoutId);
  };

  return debounced;
}

export const updateDropdownList = (
  {
    list,
    index,
    setList,
    setListIndex,
    initialOrder
  }: UpdateDropdownListProps & { initialOrder: string[] }
) => {
  const currentDay = list[index];

  const sortedRest = list
    .filter((_, i) => i !== index)
    .sort((a, b) => {
      const orderA = initialOrder.indexOf(a);
      const orderB = initialOrder.indexOf(b);
      return orderA - orderB;
    });

  setList([currentDay, ...sortedRest]);
  setListIndex(index);
};

export const getOwnDishInputs = (): InputProps[] => dishOptionInputs;

export const getCookie = (cName: string): string => {
  let name = cName + "=";
  let decodedCookie = decodeURIComponent(document.cookie);
  let ca = decodedCookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return "";
}

export function findMatchingOptionIndexes<T>(
  source: T[],
  target: T[],
  comparator: (a: T, b: T) => boolean = (a, b) => a === b
): number[] {
  const indexes: number[] = [];
  for (let i = 0; i < source.length; i++) {
    const index = target.findIndex(item => comparator(item, source[i]));
    if (index !== -1) {
      indexes.push(index);
    }
  }
  return indexes;
}

export function getFileExtensionFromUrl(url: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const segments = pathname.split('/');
    const lastSegment = segments.length ? segments[segments.length - 1] : undefined;
    if (!lastSegment) return null;

    const parts = lastSegment.split('.');
    return parts.length > 1 ? parts.pop()! : null;
  } catch {
    return null;
  }
}

