import React from 'react';
import DOMPurify from 'dompurify';
import { marked } from 'marked';

/**
 * MarkdownContentView
 * Safely renders markdown content with XSS protection
 */
function MarkdownContentView({ content }) {
  const sanitizedHtml = DOMPurify.sanitize(marked.parse(content || ''));
  
  return (
    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
  );
}

export default MarkdownContentView;
