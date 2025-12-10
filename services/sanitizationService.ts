// HTML sanitization service for untrusted user-generated content.
// Uses DOMPurify to strip potentially malicious scripts and attributes.

import DOMPurify from 'dompurify'; // Default import for the function
import type { Config } from 'dompurify'; // Type-only import for Config

// Configure DOMPurify with safe defaults.
// Strips scripts, event handlers, dangerous protocols, and unknown tags.
const config: Config & { RETURN_TRUSTED_TYPE: false } = {
  ALLOWED_TAGS: [
    'b', 'i', 'em', 'strong', 'u', 'del', 'ins', 'mark',
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'br', 'span', 'div', 'blockquote', 'pre', 'code',
    'ul', 'ol', 'li',
    'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'a', 'img'
  ],
  ALLOWED_ATTR: [
    'href', 'src', 'alt', 'title', 'class', 'id',
    'data-testid' // Allow test IDs for testing
  ],
  ALLOW_UNKNOWN_PROTOCOLS: false,
  KEEP_CONTENT: true,
  RETURN_TRUSTED_TYPE: false // Ensure a string is always returned
};

/**
 * Sanitize untrusted HTML content to prevent XSS attacks.
 * 
 * @param dirtyHtml - Raw HTML string that may contain malicious code
 * @returns Sanitized HTML string safe to render with dangerouslySetInnerHTML
 * 
 * @example
 * const unsafeHtml = '<div onclick="alert(1)"><script>alert(2)</script>text</div>';
 * const safe = sanitizeHtml(unsafeHtml);
 * // Result: '<div>text</div>'
 */
export function sanitizeHtml(dirtyHtml: string | null | undefined): string {
  if (!dirtyHtml) return '';
  
  try {
    return DOMPurify.sanitize(dirtyHtml, config) as unknown as string;
  } catch (error) {
    console.error('[Sanitization Error]', error);
    // On error, return empty string to be safe
    return '';
  }
}

/**
 * Validate that HTML content is safe before storing it.
 * Can be used during input validation/ingest stages.
 * 
 * @param html - HTML string to validate
 * @returns true if content is safe, false if it contained dangerous patterns
 */
export function isHtmlSafe(html: string | null | undefined): boolean {
  if (!html) return true; // Empty is safe
  
  // Check if content changed after sanitization (indicates unsafe patterns removed)
  const sanitized = sanitizeHtml(html);
  return sanitized === html;
}

/**
 * Strip HTML tags and return plain text.
 * Useful for preview/summary generation.
 * 
 * @param html - HTML string
 * @returns Plain text content
 */
export function htmlToPlainText(html: string | null | undefined): string {
  if (!html) return '';
  
  // First sanitize to remove scripts, then strip tags
  const sanitized = sanitizeHtml(html);
  // Simple tag stripping (regex approach for plain text extraction)
  return sanitized.replace(/<[^>]*>?/gm, '').trim();
}
