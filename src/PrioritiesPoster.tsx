import { useEffect, useState } from 'react';
import { Download, Image as ImageIcon, Share2 } from 'lucide-react';
import { topicLabel, type Topic } from './Topics';

// Only the public topic names go into the artwork. Never embed a page URL or raw answers.
async function printPoster(labels: string) {
  const illustration = new Image();
  illustration.src = '/voice.svg';
  await Promise.all([
    illustration.decode(),
    document.fonts.load('70px Anton'),
    document.fonts.load('800 15px Jakarta'),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  ctx.scale(3, 3);
  const ink = '#16100c',
    orange = '#ff761c';
  ctx.fillStyle = orange;
  ctx.fillRect(0, 0, 360, 640);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.font = '74px Anton';
  ctx.fillText('MY CAMPUS', 180, 91, 318);
  ctx.fillText('PRIORITIES', 180, 168, 318);
  ctx.drawImage(illustration, 43, 177, 274, 224);

  ctx.beginPath();
  for (let x = 0; x <= 360; x += 6) ctx.lineTo(x, 412 + 4 * Math.sin(x) + 2 * Math.sin(5 * x));
  ctx.lineTo(360, 640);
  ctx.lineTo(0, 640);
  ctx.fill();
  const lines = labels.split('\n');
  const spacing = Math.min(64, 164 / lines.length);
  ctx.font = Math.min(48, spacing * 0.83) + 'px Anton';
  ctx.fillStyle = 'white';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillText(line.toUpperCase(), 180, 504 + (i - (lines.length - 1) / 2) * spacing, 316);
  });
  ctx.fillStyle = orange;
  ctx.fillRect(22, 592, 316, 2);
  ctx.font = '800 15px Jakarta';
  ctx.textAlign = 'left';
  ctx.fillText('Mama MUBS', 22, 615);
  ctx.textAlign = 'right';
  ctx.fillText('Nakawa', 338, 615);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw Error('Image unavailable');
  return new File([blob], 'my-campus-priorities.png', { type: blob.type });
}

function Preview({ labels }: { labels: string }) {
  const [image, setImage] = useState<{ src: string; file: File }>();
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    let src = '';
    printPoster(labels)
      .then((file) => {
        if (cancelled) return;
        src = URL.createObjectURL(file);
        setImage({ src, file });
      })
      .catch(() => {
        if (!cancelled) setError('Could not make a poster. Close the preview and try again.');
      });
    return () => {
      cancelled = true;
      if (src) URL.revokeObjectURL(src);
    };
  }, [labels]);
  if (!image) return <p role="status">{error || 'Making your poster…'}</p>;
  const files = [image.file];
  return (
    <>
      <img
        src={image.src}
        width="1080"
        height="1920"
        alt={'My campus priorities — ' + labels.replaceAll('\n', ', ')}
      />
      <div className="row">
        <a className="btn" href={image.src} download={image.file.name}>
          <Download aria-hidden="true" /> Save PNG
        </a>
        {typeof navigator.share === 'function' && navigator.canShare?.({ files }) && (
          <button
            className="soft"
            onClick={async () => {
              setError('');
              try {
                await navigator.share({ files });
              } catch (e) {
                if (!(e instanceof DOMException && e.name === 'AbortError'))
                  setError('Save the PNG and share it from your gallery.');
              }
            }}
          >
            <Share2 aria-hidden="true" /> Share image
          </button>
        )}
      </div>
      {error && <p role="status">{error}</p>}
    </>
  );
}

export function PrioritiesPoster({ picks }: { picks: Topic[] }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="poster-tool" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <ImageIcon aria-hidden="true" /> {open ? 'Close poster' : 'Preview my priorities poster'}
      </summary>
      {open && <Preview labels={picks.map(topicLabel).join('\n')} />}
    </details>
  );
}
