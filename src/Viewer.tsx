import { useEffect, useRef, useState } from 'react';
import { Play, Radio } from 'lucide-react';
import type { Broadcast } from './community';
import { useSite } from './ui';
import { signal, describe, connected } from './media';
export default function Viewer({ live, focus }: { live: Broadcast; focus?: string }) {
  const { s } = useSite();
  const video = useRef<HTMLVideoElement>(null),
    pc = useRef<RTCPeerConnection | null>(null);
  const [mode, set] = useState<'off' | 'joining' | 'online' | 'failed'>('off');
  const [audio, only] = useState(() => document.documentElement.classList.contains('low'));
  function close() {
    const active = pc.current;
    pc.current = null;
    active?.close();
    if (video.current) video.current.srcObject = null;
  }
  useEffect(() => {
    const leave = () => {
      close();
      set('off');
    };
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      close();
    };
  }, []);
  async function join() {
    set('joining');
    try {
      const player = new RTCPeerConnection();
      pc.current = player;
      const stream = new MediaStream();
      video.current!.srcObject = stream;
      player.ontrack = (e) => {
        stream.addTrack(e.track);
        void video.current?.play().catch(() => {});
      };
      player.onconnectionstatechange = () => {
        if (pc.current === player && ['disconnected', 'failed', 'closed'].includes(player.connectionState)) {
          close();
          set('failed');
        }
      };
      player.addTransceiver('audio', { direction: 'recvonly' });
      if (!audio) player.addTransceiver('video', { direction: 'recvonly' });
      const offer = await describe(player, await player.createOffer());
      const res = await signal(s.csrf, { type: 'watch', id: live.id, offer });
      if (!res.answer) throw Error();
      await player.setRemoteDescription({ type: 'answer', sdp: res.answer });
      await connected(player);
      if (pc.current === player) set('online');
    } catch {
      close();
      set('failed');
    }
  }
  return (
    <section className="on-air panel">
      <div className="between">
        <strong className="badge">
          <Radio size={16} /> Live now
        </strong>
        <small>Campus broadcast</small>
      </div>
      <h2>{live.title}</h2>
      <video
        controls
        autoPlay
        playsInline
        ref={video}
        hidden={mode !== 'online' && mode !== 'joining'}
        className={audio ? 'audio-only' : ''}
        aria-label="Live campus video"
      />
      {focus && <p className="focus">Now answering · {focus}</p>}
      {mode === 'online' ? (
        <button
          className="soft"
          onClick={() => {
            close();
            set('off');
          }}
        >
          Leave stream
        </button>
      ) : (
        <>
          {mode === 'failed' && (
            <p role="alert">The stream could not connect. You can retry or keep using chat.</p>
          )}
          <div className="row">
            <button className="btn" onClick={join} disabled={mode === 'joining'}>
              <Play />
              {mode === 'joining' ? 'Connecting…' : audio ? 'Listen live' : 'Watch live'}
            </button>
            <label className="choice">
              <input
                type="checkbox"
                checked={audio}
                disabled={mode === 'joining'}
                onChange={(e) => only(e.target.checked)}
              />
              Audio only
            </label>
          </div>
        </>
      )}
      <small>Playback uses mobile data. Use Q&amp;A below to ask a question.</small>
    </section>
  );
}
