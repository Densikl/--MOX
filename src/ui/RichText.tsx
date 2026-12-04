/** Renders `code` spans for backticks; newlines are kept by CSS. */
export function RichText({ text }: { text: string }) {
  return text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))
}
