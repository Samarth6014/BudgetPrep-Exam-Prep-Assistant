import React from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';

export default function SourceModal({ source, onClose }) {
  if (!source) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="card-header" style={{ marginBottom: '0.75rem' }}>
          <div>
            <span className="badge badge-blue">Official Source Citation</span>
            <h3 style={{ margin: '0.4rem 0 0', fontSize: '1.25rem' }}>
              Paragraph {source.paragraphNumber} • Page {source.pageNumber}
            </h3>
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label="Close source viewer">
            <X size={16} />
          </button>
        </div>

        <blockquote className="source-quote">“{source.originalParagraph}”</blockquote>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginTop: '1rem',
          }}
        >
          <span style={{ fontSize: '0.82rem', color: 'var(--text-subtle)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <FileText size={15} />
            Verbatim excerpt from official Union Budget PDF
          </span>
          <a
            href={source.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm"
          >
            Open Official PDF <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
