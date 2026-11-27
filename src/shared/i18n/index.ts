import { es } from './es';

/**
 * Hand-made, typed dictionary lookup. Components never hold display text: they call `t()` with a
 * key from `es.ts`. A second language is one more file with the same keys and a way to choose it.
 */
type Messages = typeof es;

export type MessageKey = keyof Messages;

type PlaceholderNames<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}`
  ? Name | PlaceholderNames<Rest>
  : never;

type MessageParams<Key extends MessageKey> = [PlaceholderNames<Messages[Key]>] extends [never]
  ? []
  : [params: Record<PlaceholderNames<Messages[Key]>, string | number>];

const PLACEHOLDER = /\{(\w+)\}/g;

/** Fills the `{name}` placeholders of a template; one with no value is left as written. */
export function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(PLACEHOLDER, (placeholder, name: string) =>
    name in params ? String(params[name]) : placeholder,
  );
}

/** The text for a key. The compiler requires the params the text's placeholders name. */
export function t<Key extends MessageKey>(key: Key, ...args: MessageParams<Key>): string {
  const [params] = args;
  const template: string = es[key];
  return params ? interpolate(template, params) : template;
}
