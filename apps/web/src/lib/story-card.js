// Turns the 1080x1920 story card SVG into a PNG the browser can share to a
// story or save. Stories apps do not accept SVG, so we rasterize on a canvas.
export const STORY_WIDTH = 1080;
export const STORY_HEIGHT = 1920;

async function svgToPngBlob(svgText) {
  const svgBlob = new Blob([svgText], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('The card image could not be drawn.'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = STORY_WIDTH;
    canvas.height = STORY_HEIGHT;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, STORY_WIDTH, STORY_HEIGHT);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The card image could not be saved.'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Shares the card through the native share sheet when files are supported,
// otherwise downloads it. Returns 'shared' | 'downloaded' | 'cancelled'.
export async function shareStoryCard(cardUrl, fileName = 'match-by-birth-story.png') {
  const response = await fetch(cardUrl);
  if (!response.ok) throw new Error('The share card is not available yet.');
  const blob = await svgToPngBlob(await response.text());
  const file = typeof File === 'function' ? new File([blob], fileName, { type: 'image/png' }) : null;

  if (file && navigator.canShare?.({ files: [file] }) && navigator.share) {
    try {
      await navigator.share({ files: [file], title: 'Match by Birth' });
      return 'shared';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled';
    }
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return 'downloaded';
}
