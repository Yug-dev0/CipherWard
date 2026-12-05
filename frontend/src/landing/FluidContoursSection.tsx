import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, Upload, ScanLine, ClipboardCheck, ShieldCheck, Download } from 'lucide-react';

const stages = [
  ['Ingest & Sandbox', 'Files are validated by magic bytes, encrypted with AES-256-GCM, and parsed in isolation.', Upload],
  ['11-Layer Detect', 'Checksum patterns, Indic transliteration, gazetteers, and propagation flag every identifier.', ScanLine],
  ['Human Review', 'Uncertain detections and illegible handwriting regions route directly to a reviewer.', ClipboardCheck],
  ['Canary Verify', 'An independent verifier re-reads the saved output bytes with HMAC canaries and OCR.', ShieldCheck],
  ['SHA-256 Release', 'Approval binds to the exact version hash; exports carry recipient-salted fingerprints.', Download],
] as const;

export default function FluidContoursSection() {
  const stagesRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = stagesRef.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) {
      setEntered(true);
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setEntered(true);
    }, { threshold: .1, rootMargin: '0px 0px -8% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="flow" id="how-it-works">
      <div className="flow-content">
        <div className="flow-heading">
          <div className="eyebrow">Fail-closed lifecycle</div>
          <h2>Let clinical data flow.<br /><em>Keep identities sealed.</em></h2>
          <p>Nothing can be downloaded until independent verification passes and an authorized privacy officer approves the exact SHA-256 digest.</p>
        </div>
        <div ref={stagesRef} className={`flow-stages${entered ? ' has-entered' : ''}${visible ? ' is-visible' : ''}`}>
          {stages.map(([title, body, Icon], i) => (
            <article key={title} style={{ '--stage-index': i } as CSSProperties}>
              <div className="stage-icon"><Icon size={19} /></div>
              <span>0{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
              <div className={`stage-demo stage-demo-${i}`} aria-hidden="true">
                <div className="stage-tray" />
                <div className="stage-sheet"><i /><i /><i /><div className="stage-scan" /></div>
                <div className="stage-badge"><Icon size={13} /></div>
                <span className="stage-demo-label">{['ENCRYPTED', '11 LAYERS', 'HITL', 'VERIFIED', 'EXPORTED'][i]}</span>
              </div>
              {i < stages.length - 1 && <span className="stage-link" aria-hidden="true"><ArrowRight size={14} /></span>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
