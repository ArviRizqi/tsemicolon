/** Interpret only paired emphasis. Never render user HTML. */
export function Verse({ text }: { text: string }) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part, i) =>
    i % 2 === 0 ? part : part.startsWith("**")
      ? <strong key={i}>{part.slice(2,-2)}</strong>
      : <em key={i}>{part.slice(1,-1)}</em>
  );
}

export function previewText(body: string, type: string, excerpt?: string) {
  if (excerpt) return excerpt;
  if (type === "quote") return body;
  if (type === "prose") return body.slice(0, 700);
  if (body.length <= 700 && body.split("\n").length <= 12) return body;
  const first = body.split(/\n[ \t]*\n/)[0];
  return first.split("\n").slice(0,12).join("\n").slice(0,700);
}
