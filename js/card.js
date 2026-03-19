async function downloadFullResults() {
  const btn = document.getElementById('download-card-btn');
  const originalText = btn ? btn.textContent : 'Download Results';

  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('PDF library not ready. Please refresh the page and try again.');
    return;
  }

  if (btn) { btn.textContent = 'Generating PDF...'; btn.disabled = true; }

  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const PW = 210, PH = 297, M = 18;
    const CW = PW - M * 2;
    let y = M;

    // Accent and text colors (white background for readability)
    const accent  = quizType === 'women' ? [180, 70, 100] : [150, 110, 40];
    const dark    = [20, 20, 20];
    const muted   = [100, 100, 100];

    // White background
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, PW, PH, 'F');

    // Add a new page with white background
    const newPage = () => {
      pdf.addPage();
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, PW, PH, 'F');
      y = M;
    };

    // Ensure there's enough vertical space; start new page if not
    const need = (h) => { if (y + h > PH - M) newPage(); };

    // Add wrapped text block and advance y
    const addBlock = (text, size, bold, rgb, align, gapAfter) => {
      if (!text) return;
      pdf.setFontSize(size);
      pdf.setFont('helvetica', bold ? 'bold' : 'normal');
      pdf.setTextColor(rgb[0], rgb[1], rgb[2]);
      const lineH = size * 0.40;
      const lines = pdf.splitTextToSize(String(text), CW);
      lines.forEach(line => {
        need(lineH + 1);
        pdf.text(line, align === 'center' ? PW / 2 : M, y, { align: align || 'left' });
        y += lineH + 0.8;
      });
      y += gapAfter || 0;
    };

    // ── HEADER ──────────────────────────────────────────────────
    addBlock('YOUR PRIMAL ARCHETYPE RESULT', 9, true, accent, 'center', 2);

    const archetypeName = document.getElementById('result-archetype-name')?.textContent || '';
    addBlock(archetypeName.toUpperCase(), 26, true, dark, 'center', 3);

    // Divider line
    pdf.setDrawColor(accent[0], accent[1], accent[2]);
    pdf.setLineWidth(0.8);
    pdf.line(M + 30, y, PW - M - 30, y);
    y += 7;

    const tagline = document.getElementById('result-tagline')?.textContent || '';
    addBlock(tagline, 12, false, accent, 'center', 3);

    const shadowEl = document.getElementById('result-shadow');
    const shadowText = shadowEl ? shadowEl.innerText.trim() : '';
    addBlock(shadowText, 10, false, muted, 'center', 7);

    // ── WOMEN: DYNAMIC BLOCK ────────────────────────────────────
    if (quizType === 'women') {
      const dynamicName = document.getElementById('dynamic-name')?.textContent?.trim() || '';
      const hisPattern  = document.getElementById('his-pattern')?.textContent?.trim() || '';
      if (dynamicName) addBlock(dynamicName, 11, true, dark, 'left', 2);
      if (hisPattern)  addBlock(hisPattern,  10, false, muted, 'left', 6);
    }

    // ── SECTIONS (YOU / HIM / YOUR MARRIAGE) ────────────────────
    [
      ['s1-title', 's1-content'],
      ['s2-title', 's2-content'],
      ['s3-title', 's3-content'],
    ].forEach(([tid, cid]) => {
      const title   = document.getElementById(tid)?.textContent?.trim() || '';
      const content = document.getElementById(cid)?.innerText?.trim() || '';
      if (!title && !content) return;

      need(14);

      // Light grey title bar
      pdf.setFillColor(245, 245, 245);
      pdf.rect(M - 4, y - 5, CW + 8, 9, 'F');
      addBlock(title, 12, true, accent, 'left', 3);
      addBlock(content, 10.5, false, dark, 'left', 8);
    });

    // ── CONVERSATION GUIDE (women only) ─────────────────────────
    if (quizType === 'women' && typeof CONVERSATION_GUIDE !== 'undefined') {
      need(14);
      pdf.setDrawColor(210, 210, 210);
      pdf.setLineWidth(0.4);
      pdf.line(M, y, PW - M, y);
      y += 7;

      addBlock('For Women', 12, true, accent, 'left', 2);
      addBlock(CONVERSATION_GUIDE.title, 13, true, dark, 'left', 6);

      CONVERSATION_GUIDE.steps.forEach(step => {
        need(14);
        addBlock(`${step.number}  ${step.title}`, 11, true, accent, 'left', 2);
        addBlock(step.content, 10.5, false, dark, 'left', 6);
      });
    }

    // ── FOOTER ───────────────────────────────────────────────────
    need(10);
    y += 4;
    pdf.setDrawColor(220, 220, 220);
    pdf.setLineWidth(0.3);
    pdf.line(M, y, PW - M, y);
    y += 5;
    addBlock('quiz.primalfathers.com', 8, false, muted, 'center', 0);

    const key = resultKey || 'result';
    pdf.save(`primal-${quizType}-${key.toLowerCase()}-results.pdf`);

  } catch (err) {
    console.error('Download failed:', err);
    alert('Download failed. Please try again.');
  } finally {
    if (btn) { btn.textContent = originalText; btn.disabled = false; }
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  words.forEach((word, i) => {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = word + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  });

  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }

  return currentY;
}
