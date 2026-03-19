async function downloadFullResults() {
  const btn = document.getElementById('download-card-btn');
  const originalText = btn ? btn.textContent : 'Download Results';

  if (!window.html2canvas) {
    alert('Download library not ready. Please refresh the page and try again.');
    return;
  }

  if (!window.jspdf || !window.jspdf.jsPDF) {
    alert('PDF library not ready. Please refresh the page and try again.');
    return;
  }

  if (btn) {
    btn.textContent = 'Generating PDF...';
    btn.disabled = true;
  }

  // Hide action buttons so they don't appear in the download
  const actionsEl = document.querySelector('.result-actions');
  if (actionsEl) actionsEl.style.visibility = 'hidden';

  const resultScreen = document.getElementById('screen-result');
  const bgColor = quizType === 'women' ? '#2a1a2e' : '#12202e';
  const archetypeKey = resultKey || 'result';
  const fileName = `primal-${quizType}-${archetypeKey.toLowerCase()}-results.pdf`;

  // Capture the full scrollable height of the page, not just the viewport
  const fullHeight = Math.max(
    resultScreen.scrollHeight,
    document.body.scrollHeight,
    document.documentElement.scrollHeight
  );
  const fullWidth = resultScreen.offsetWidth;

  try {
    const canvas = await html2canvas(resultScreen, {
      backgroundColor: bgColor,
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: fullWidth,
      height: fullHeight,
      windowWidth: fullWidth,
      windowHeight: fullHeight,
      scrollX: 0,
      scrollY: 0,
    });

    const { jsPDF } = window.jspdf;
    const imgData = canvas.toDataURL('image/png');

    // A4 width in mm; height proportional to canvas
    const pdfWidth = 210;
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [pdfWidth, Math.max(pdfHeight, 297)],
    });

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(fileName);
  } catch (err) {
    console.error('Download failed:', err);
    alert('Download failed. Please try again.');
  } finally {
    if (actionsEl) actionsEl.style.visibility = '';
    if (btn) {
      btn.textContent = originalText;
      btn.disabled = false;
    }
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
