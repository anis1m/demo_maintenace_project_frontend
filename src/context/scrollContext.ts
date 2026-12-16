import type { InjectionKey } from "vue";

export const ScrollContextKey: InjectionKey<() => void> =
  Symbol("ScrollContext");