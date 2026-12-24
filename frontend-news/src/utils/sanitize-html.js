import sanitizeHtml from 'sanitize-html';

const RICH_HTML_OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    'h1',
    'h2',
    'img',
    'figure',
    'figcaption',
    'u',
    's',
    'del',
    'sub',
    'sup',
    'span',
    'div'
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ['href', 'name', 'target', 'rel', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    th: ['colspan', 'rowspan', 'scope', 'align'],
    td: ['colspan', 'rowspan', 'align'],
    '*': ['class']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesAppliedToAttributes: ['href', 'src'],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      if (attribs.target === '_blank') {
        return {
          tagName,
          attribs: { ...attribs, rel: 'noopener noreferrer' }
        };
      }
      return { tagName, attribs };
    }
  }
};

export function sanitizeRichHtml(html) {
  if (!html) return '';
  return sanitizeHtml(String(html), RICH_HTML_OPTIONS);
}
