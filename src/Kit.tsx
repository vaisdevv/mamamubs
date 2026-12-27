import { useRef, useState } from 'react';
import { Heading, useSite, Empty } from './ui';
export default function Kit() {
  const { s } = useSite();
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, show] = useState(''),
    [ready, set] = useState(false);
  if (!s.flags.kit)
    return (
      <>
        <Heading eyebrow="Join In">Share Kit</Heading>
        <Empty>The kit is closed.</Empty>
      </>
    );
  async function draw(file?: File) {
    show('');
    set(false);
    if (!file || file.size > 4000000 || !['image/jpeg', 'image/png'].includes(file.type)) {
      show('Choose a JPEG or PNG under 4 MB.');
      return;
    }
    try {
      const photo = await createImageBitmap(file);
      if (photo.width * photo.height > 24000000) {
        photo.close();
        throw Error();
      }
      const ctx = ref.current!.getContext('2d')!,
        scale = Math.min(photo.width / 852, photo.height / 760),
        w = 852 * scale,
        h = 760 * scale;
      ctx.fillStyle = '#ff8125';
      ctx.fillRect(0, 0, 900, 900);
      ctx.drawImage(photo, (photo.width - w) / 2, (photo.height - h) / 2, w, h, 24, 24, 852, 760);
      photo.close();
      ctx.fillStyle = '#141410';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('Mama MUBS', 45, 858);
      set(true);
    } catch {
      show('Choose a smaller, valid photo.');
    }
  }
  return (
    <>
      <Heading
        eyebrow="Join In"
        sub="Your photo stays on this device. Use a picture you have permission to share."
      >
        Share Kit
      </Heading>
      <div className="narrow">
        <label>
          Choose a photo
          <input type="file" accept="image/jpeg,image/png" onChange={(e) => draw(e.target.files?.[0])} />
        </label>
        <p role="status">{error}</p>
        <canvas ref={ref} width="900" height="900" hidden={!ready} aria-label="Your framed photo" />
        {ready && (
          <button
            className="btn"
            onClick={() => {
              const link = document.createElement('a');
              link.download = 'frame.png';
              link.href = ref.current!.toDataURL();
              link.click();
            }}
          >
            Save frame
          </button>
        )}
        <button className="soft" onClick={() => window.print()}>
          Print
        </button>
      </div>
    </>
  );
}
