import { describe, it, expect } from 'vitest';
import { sanitizeHtml, htmlToPlainText, isHtmlSafe } from './sanitizationService';

describe('sanitizationService', () => {
  describe('sanitizeHtml', () => {
    it('should remove script tags', () => {
      const input = '<div>Hello <script>alert("xss")</script> World</div>';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('script');
      expect(result).toContain('Hello');
      expect(result).toContain('World');
    });

    it('should remove event handlers', () => {
      const input = '<div onclick="alert(1)">Click me</div>';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('onclick');
      expect(result).toContain('Click me');
    });

    it('should remove dangerous attributes', () => {
      const input = '<a href="javascript:alert(1)">Click</a>';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('javascript:');
    });

    it('should allow safe HTML tags', () => {
      const input = '<p><b>Bold</b> and <i>italic</i></p>';
      const result = sanitizeHtml(input);
      expect(result).toContain('<b>');
      expect(result).toContain('<i>');
      expect(result).toContain('Bold');
    });

    it('should allow safe attributes like href', () => {
      const input = '<a href="https://example.com">Link</a>';
      const result = sanitizeHtml(input);
      expect(result).toContain('href="https://example.com"');
    });

    it('should handle null/undefined gracefully', () => {
      expect(sanitizeHtml(null)).toBe('');
      expect(sanitizeHtml(undefined)).toBe('');
      expect(sanitizeHtml('')).toBe('');
    });

    it('should remove img tags with malicious src', () => {
      const input = '<img src="x" onerror="alert(1)">';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('onerror');
    });

    it('should preserve allowed img tags', () => {
      const input = '<img src="https://example.com/image.png" alt="Example">';
      const result = sanitizeHtml(input);
      expect(result).toContain('<img');
      expect(result).toContain('src="https://example.com/image.png"');
    });

    it('should strip SVG-based attacks', () => {
      const input = '<svg><script>alert(1)</script></svg>';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('script');
    });

    it('should handle nested dangerous tags', () => {
      const input = '<div><div onclick="alert(1)"><script>console.log("xss")</script>Text</div></div>';
      const result = sanitizeHtml(input);
      expect(result).not.toContain('onclick');
      expect(result).not.toContain('script');
      expect(result).toContain('Text');
    });
  });

  describe('htmlToPlainText', () => {
    it('should strip HTML and return plain text', () => {
      const input = '<p>Hello <b>World</b></p>';
      const result = htmlToPlainText(input);
      expect(result).toBe('Hello World');
    });

    it('should sanitize before stripping', () => {
      const input = '<p>Hello<script>alert(1)</script> World</p>';
      const result = htmlToPlainText(input);
      expect(result).toBe('Hello World');
      expect(result).not.toContain('script');
    });

    it('should handle null/undefined gracefully', () => {
      expect(htmlToPlainText(null)).toBe('');
      expect(htmlToPlainText(undefined)).toBe('');
      expect(htmlToPlainText('')).toBe('');
    });

    it('should preserve text content across multiple tags', () => {
      const input = '<h1>Title</h1><p>Paragraph</p><ul><li>Item</li></ul>';
      const result = htmlToPlainText(input);
      expect(result).toContain('Title');
      expect(result).toContain('Paragraph');
      expect(result).toContain('Item');
    });
  });

  describe('isHtmlSafe', () => {
    it('should return true for safe HTML', () => {
      const input = '<p>Hello <b>World</b></p>';
      expect(isHtmlSafe(input)).toBe(true);
    });

    it('should return false for unsafe HTML with scripts', () => {
      const input = '<p>Hello <script>alert(1)</script> World</p>';
      expect(isHtmlSafe(input)).toBe(false);
    });

    it('should return false for unsafe HTML with event handlers', () => {
      const input = '<div onclick="alert(1)">Click me</div>';
      expect(isHtmlSafe(input)).toBe(false);
    });

    it('should return true for null/undefined', () => {
      expect(isHtmlSafe(null)).toBe(true);
      expect(isHtmlSafe(undefined)).toBe(true);
      expect(isHtmlSafe('')).toBe(true);
    });

    it('should return false for javascript: protocol', () => {
      const input = '<a href="javascript:alert(1)">Click</a>';
      expect(isHtmlSafe(input)).toBe(false);
    });
  });
});
