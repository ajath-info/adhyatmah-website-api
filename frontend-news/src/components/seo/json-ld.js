// Generic JSON-LD renderer for server components.
// Usage: <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', ... }} />
// `<` is escaped so user-entered text (product names, bios) can never close the
// <script> tag early.
export default function JsonLd({ data }) {
  if (!data) return null;
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
