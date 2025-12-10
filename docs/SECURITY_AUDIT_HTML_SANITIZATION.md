# HTML Sanitization Security Audit

## Overview
This audit documents all usages of `NoteBlock.content` and verifies that unsafe HTML rendering is protected by the `sanitizeHtml()` helper from `services/sanitizationService.ts`.

## Threat Model
`NoteBlock.content` is a user-editable HTML field that may contain:
- Malicious `<script>` tags
- Event handlers (`onclick`, `onerror`, etc.)
- Dangerous protocols (`javascript:`, `data:`)
- SVG-based XSS vectors
- Attribute injection attacks

## Sanitization Strategy
All rendering paths use **DOMPurify** configured to:
- Allow safe HTML tags (headings, paragraphs, lists, tables, formatting)
- Allow safe attributes (`href`, `src`, `alt`, `title`, `class`, `id`)
- Reject scripts, event handlers, and dangerous protocols
- Reject SVG and data URIs by default

## Code Audit Results

### File: `types.ts` (Lines 176–184)
**Status:** ✅ SECURED  
**Changes:**
- Added security warnings to `NoteBlock` interface
- Documented that `content` field is untrusted HTML
- Specified that all consumers must use `sanitizeHtml()` before rendering

### File: `components/NotesWorkspace.tsx`
**All rendering paths audited:**

#### 1. Line ~164: Text extraction for search/export
```typescript
// BEFORE: const textContent = activeNote.blocks.map(b => b.content.replace(/<[^>]*>?/gm, '')).join('\n');
// AFTER:  const textContent = activeNote.blocks.map(b => htmlToPlainText(b.content)).join('\n');
```
**Status:** ✅ FIXED  
**Reason:** `htmlToPlainText()` sanitizes then extracts text, preventing script execution

#### 2. Line ~264: Preview generation
```typescript
// BEFORE: ? note.blocks[0].content.replace(/<[^>]*>?/gm, '').substring(0, 100)
// AFTER:  ? htmlToPlainText(note.blocks[0].content).substring(0, 100)
```
**Status:** ✅ FIXED  
**Reason:** Uses sanitized plain text extraction for preview

#### 3. Line ~470-471: Content synchronization in EditableNoteBlock
```typescript
useEffect(() => {
    if (contentRef.current) {
        const sanitized = sanitizeHtml(block.content);  // SANITIZED
        if (contentRef.current.innerHTML !== sanitized) {
            contentRef.current.innerHTML = sanitized;
        }
    }
}, [block.content]);
```
**Status:** ✅ FIXED  
**Reason:** Sanitizes before setting innerHTML to prevent XSS

#### 4. Line ~499: Mastered block rendering
```typescript
// BEFORE: <div dangerouslySetInnerHTML={{ __html: block.content }} />
// AFTER:  <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.content) }} />
```
**Status:** ✅ FIXED  
**Reason:** Sanitization applied before passing to dangerouslySetInnerHTML

#### 5. Line ~526: Editable block rendering
```typescript
// BEFORE: <div ... dangerouslySetInnerHTML={{ __html: block.content }} ... />
// AFTER:  <div ... dangerouslySetInnerHTML={{ __html: sanitizeHtml(block.content) }} ... />
```
**Status:** ✅ FIXED  
**Reason:** Sanitization applied before DOM insertion

### File: `services/sanitizationService.ts`
**Status:** ✅ NEW (SECURE)  
**Functions:**
1. `sanitizeHtml(dirtyHtml)` - Primary sanitization function using DOMPurify
2. `isHtmlSafe(html)` - Validates HTML safety (for ingest checks)
3. `htmlToPlainText(html)` - Extracts plain text safely

## Test Coverage
**File:** `services/sanitizationService.test.ts`

Tests verify:
- ✅ Script tag removal
- ✅ Event handler stripping
- ✅ Protocol validation (`javascript:` rejection)
- ✅ Safe tag preservation
- ✅ Safe attribute preservation
- ✅ SVG attack prevention
- ✅ Null/undefined handling
- ✅ Plain text extraction
- ✅ Safety validation

**Run tests:**
```bash
npm run test  # or: npm install && npm run test
```

## Dependencies Added
- **dompurify** ^3.0.6 — Industry-standard XSS prevention library
- **@types/dompurify** ^3.0.5 — TypeScript types for DOMPurify
- **vitest** ^1.0.4 — Unit test framework

**Install:**
```bash
npm install
```

## Input Validation & Server-Side Mitigations
Currently, the codebase does NOT have server-side sanitization. Recommendations:

1. **On Note Creation/Update:** Validate and sanitize `block.content` on the backend (or in an ingest pipeline) using a server-side HTML sanitizer (e.g., bleach in Python, html-sanitizer in Node.js).
2. **Content Policy:** Document expected HTML format for note blocks; reject outliers.
3. **Rate Limiting:** Limit note updates to prevent fuzzing/scanning attacks.
4. **Logging:** Log suspicious HTML patterns (contains scripts, event handlers, etc.) for audit trail.

## Verification Checklist

- [x] All `NoteBlock.content` rendering paths use `sanitizeHtml()`
- [x] Types documented with security warnings
- [x] Sanitization service implemented with DOMPurify
- [x] Unit tests cover XSS vectors
- [x] No dangerouslySetInnerHTML without sanitization in EditableNoteBlock
- [x] Plain text extraction uses sanitization
- [x] Test file created (`sanitizationService.test.ts`)
- [x] DOMPurify configured with safe defaults

## Known Limitations

1. **Client-Side Only:** Current implementation sanitizes only on the client. Server-side validation is recommended for defense-in-depth.
2. **Rich Text Editing:** DOMPurify strips unknown tags; if more complex HTML (e.g., MathML, custom data attributes) is needed later, config must be updated.
3. **Performance:** Sanitization on every render may have negligible impact but should be monitored if there are performance concerns.

## Deployment Checklist

Before deploying:
1. Run `npm install` to install DOMPurify
2. Run `npm run test` to verify sanitization tests pass
3. Review `services/sanitizationService.ts` configuration for your use case
4. Consider adding server-side sanitization in the backend (future work)
5. Add security headers (CSP) in `index.html` for defense-in-depth

## Future Improvements

1. **Server-Side Sanitization:** Add backend validation in note ingest endpoints
2. **Content Security Policy (CSP):** Add strict CSP headers to prevent inline script execution
3. **Audit Logging:** Log all sanitization events (scripts removed, etc.) for security monitoring
4. **Custom HTML Config:** Allow configurable whitelist for advanced use cases
5. **Rate Limiting:** Implement rate limits on note updates to prevent fuzz testing
