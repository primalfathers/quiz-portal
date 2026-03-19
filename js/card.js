async function downloadFullResults() {
  const btn = document.getElementById('download-card-btn');
  const originalText = btn ? btn.textContent : 'Download Results';

  if (!window.html2canvas) {
    alert('Download library not ready. Please refresh the page and try again.');
    return;
  }

  if (btn) {
    btn.textContent = 'Generating...';
    btn.disabled = true;
  }

  // Hide action buttons so they don't appear in the download
  const actionsEl = document.querySelector('.result-actions');
  if (actionsEl) actionsEl.style.visibility = 'hidden';

  const resultScreen = document.getElementById('screen-result');
  const bgColor = quizType === 'women' ? '#2a1a2e' : '#12202e';
  const archetypeKey = resultKey || 'result';
  const fileName = `primal-${quizType}-${archetypeKey.toLowerCase()}-results.png`;

  try {
    const canvas = await html2canvas(resultScreen, {
      backgroundColor: bgColor,
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: resultScreen.scrollWidth,
      height: resultScreen.scrollHeight,
      windowWidth: resultScreen.scrollWidth,
    });

    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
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
