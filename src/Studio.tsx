import { useEffect, useRef, useState } from 'react';
import { Camera, Mic, MicOff, Video, VideoOff, Radio, Square } from 'lucide-react';
import { useSite } from './ui';
import { useRoom } from './useRoom';
import { describe, signal, connected, sendTracks } from './media';

export default function Studio() {
  const { s, refresh } = useSite(),
    { data, refresh: room } = useRoom();
  const preview = useRef<HTMLVideoElement>(null),
    source = useRef<MediaStream | null>(null);
  const peers = useRef(new Set<RTCPeerConnection>()),
    session = useRef(''),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const recorder = useRef<MediaRecorder | null>(null),
    playback = useRef(''),
    mounted = useRef(true);
  const [title, name] = useState(''),
    [status, set] = useState<'idle' | 'preview' | 'starting' | 'live'>('idle');
  const [error, fail] = useState(''),
    [silent, mute] = useState(false),
    [dark, hide] = useState(false),
    [busy, working] = useState(false);
  const [url, save] = useState(''),
    [recording, record] = useState(false),
    [consent, agree] = useState(false);
  const live = data?.live,
    active = status === 'live',
    other = live && live.id !== session.current;
  const allowed = s.liveReady && s.flags.live && s.season !== 'after';
  const post = (type: string, body: Record<string, unknown> = {}) =>
    signal(s.csrf, { type, id: session.current, ...body });
  function stopRecording() {
    const r = recorder.current;
    if (r && r.state !== 'inactive') r.stop();
  }
  function release() {
    clearTimeout(timer.current);
    const id = session.current;
    session.current = '';
    stopRecording();
    for (const pc of peers.current) pc.close();
    peers.current.clear();
    source.current?.getTracks().forEach((track) => track.stop());
    source.current = null;
    if (preview.current) preview.current.srcObject = null;
    if (id)
      void signal(s.csrf, { type: 'stop', id }, true)
        .then(() => {
          if (mounted.current) {
            void room();
            void refresh();
          }
        })
        .catch(() => {
          if (mounted.current) fail('Camera stopped. Check the broadcast status again in a minute.');
        });
  }
  function stop() {
    release();
    set('idle');
    mute(false);
    hide(false);
    agree(false);
  }
  useEffect(() => {
    mounted.current = true;
    window.addEventListener('pagehide', stop);
    return () => {
      mounted.current = false;
      window.removeEventListener('pagehide', stop);
      release();
      if (playback.current) URL.revokeObjectURL(playback.current);
    };
  }, []);
  useEffect(() => {
    if (!allowed && source.current) stop();
  }, [allowed]);
  async function camera() {
    fail('');
    working(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 960 },
          height: { ideal: 540 },
          frameRate: { ideal: 24, max: 30 },
          facingMode: 'user',
        },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (!mounted.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      source.current = media;
      media.getTracks().forEach(
        (track) =>
          (track.onended = () => {
            stop();
            fail('Camera or microphone disconnected.');
          }),
      );
      preview.current!.srcObject = media;
      set('preview');
    } catch {
      fail('Allow camera and microphone access in this browser. Use HTTPS or localhost.');
    } finally {
      working(false);
    }
  }
  async function answerLocal(id: string) {
    const res = await post('pending');
    if (!res.peer || !res.offer || !source.current || session.current !== id || peers.current.size >= 4)
      return;
    const pc = new RTCPeerConnection();
    peers.current.add(pc);
    const close = () => {
      peers.current.delete(pc);
      pc.close();
    };
    pc.onconnectionstatechange = () => {
      if (['disconnected', 'failed', 'closed'].includes(pc.connectionState)) close();
    };
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp: res.offer });
      for (const t of pc.getTransceivers()) {
        const track = source.current.getTracks().find((tr) => tr.kind === t.receiver.track.kind);
        if (track) {
          await t.sender.replaceTrack(track);
          t.direction = 'sendonly';
        }
      }
      const answer = await describe(pc, await pc.createAnswer());
      await post('answer', { peer: res.peer, answer });
    } catch {
      close();
    }
  }
  function maintain(id: string) {
    let last = Date.now();
    const next = async () => {
      if (!id || id !== session.current) return;
      try {
        if (Date.now() - last >= 14000) {
          await post('beat');
          last = Date.now();
        }
        if (s.local) await answerLocal(id);
        if (id === session.current) timer.current = setTimeout(next, s.local ? 1200 : 15000);
      } catch {
        if (id === session.current) {
          stop();
          fail('Broadcast stopped. Check your connection or staff session.');
        }
      }
    };
    void next();
  }
  async function start() {
    if (!source.current || !allowed || !consent) return;
    set('starting');
    fail('');
    try {
      let publisher: RTCPeerConnection | undefined;
      if (!s.local) {
        publisher = sendTracks(source.current);
        peers.current.add(publisher);
      }
      const offer = publisher ? await describe(publisher, await publisher.createOffer()) : undefined;
      const res = await signal(s.csrf, { type: 'start', title, offer });
      if (!res.id) throw Error('Could not open a broadcast.');
      session.current = res.id;
      if (!source.current || !mounted.current) {
        release();
        return;
      }
      if (publisher) {
        await publisher.setRemoteDescription({ type: 'answer', sdp: res.answer });
        await connected(publisher);
        publisher.onconnectionstatechange = () => {
          if (
            publisher &&
            session.current === res.id &&
            ['failed', 'closed', 'disconnected'].includes(publisher.connectionState)
          ) {
            stop();
            fail('Connection lost. Broadcast stopped.');
          }
        };
      }
      await post('beat');
      if (session.current !== res.id) return;
      set('live');
      maintain(res.id);
      void room();
    } catch (e) {
      stop();
      fail(e instanceof Error ? e.message : 'Could not start live video.');
    }
  }
  function startRecording() {
    if (!source.current || !active || recorder.current) return;
    const parts: Blob[] = [];
    try {
      const r = new MediaRecorder(source.current, { videoBitsPerSecond: 750000, audioBitsPerSecond: 64000 });
      let bytes = 0;
      r.ondataavailable = (e) => {
        if (e.data.size) {
          parts.push(e.data);
          bytes += e.data.size;
        }
        if (bytes >= 32 * 1024 * 1024 && r.state === 'recording') r.stop();
      };
      r.onstop = () => {
        clearTimeout(deadline);
        recorder.current = null;
        if (!mounted.current) return;
        record(false);
        if (!parts.length) {
          fail('No recording was captured.');
          return;
        }
        if (playback.current) URL.revokeObjectURL(playback.current);
        playback.current = URL.createObjectURL(new Blob(parts, { type: r.mimeType }));
        save(playback.current);
      };
      r.start(1000);
      const deadline = setTimeout(stopRecording, 300000);
      recorder.current = r;
      record(true);
    } catch {
      fail('Recording is unavailable in this browser. Streaming can continue.');
    }
  }
  return (
    <article className="panel studio">
      <div className="between">
        <h2>
          <Radio /> Live studio
        </h2>
        {active && <strong className="badge">On air</strong>}
      </div>
      {!allowed && <p>Enable Live in Publish and configure the stream endpoints to broadcast.</p>}
      {allowed && s.local && (
        <small>
          Local rehearsal · Up to four viewers on this computer. Open{' '}
          <a href="/chat" target="_blank" rel="noreferrer">
            Campus chat
          </a>{' '}
          in a second tab.
        </small>
      )}
      {allowed && (
        <small>Start with a fresh sign-in. A staff session lasts 15 minutes, then broadcasting stops.</small>
      )}
      {other && (
        <div className="row">
          <p>Live · {live.title}</p>
          <button
            className="soft"
            onClick={async () => {
              try {
                await signal(s.csrf, { type: 'stop', id: live.id });
                void room();
              } catch {
                fail('Could not stop that broadcast.');
              }
            }}
          >
            End active broadcast
          </button>
        </div>
      )}
      <video
        playsInline
        autoPlay
        muted
        ref={preview}
        hidden={status === 'idle'}
        aria-label="Private camera preview"
      />
      {allowed && !other && status === 'idle' && (
        <button disabled={busy} className="btn" onClick={camera}>
          <Camera />
          Preview camera
        </button>
      )}
      {status !== 'idle' && (
        <>
          <div className="row">
            <button
              className="soft"
              onClick={() => {
                source.current!.getAudioTracks().forEach((t) => (t.enabled = silent));
                mute(!silent);
              }}
            >
              {silent ? <MicOff /> : <Mic />}
              {silent ? 'Unmute' : 'Mute'}
            </button>
            <button
              className="soft"
              onClick={() => {
                source.current!.getVideoTracks().forEach((t) => (t.enabled = dark));
                hide(!dark);
              }}
            >
              {dark ? <VideoOff /> : <Video />}
              {dark ? 'Camera on' : 'Camera off'}
            </button>
          </div>
          {status === 'preview' && (
            <>
              <label>
                Broadcast title
                <input
                  value={title}
                  onChange={(e) => name(e.target.value)}
                  maxLength={80}
                  placeholder="Campus questions"
                />
              </label>
              <label className="choice">
                <input type="checkbox" checked={consent} onChange={(e) => agree(e.target.checked)} />I have
                permission to broadcast and will tell participants before recording.
              </label>
            </>
          )}
          <div className="row">
            {!active && (
              <button
                className="btn"
                disabled={status === 'starting' || !consent || title.trim().length < 3}
                onClick={start}
              >
                {status === 'starting' ? 'Connecting…' : 'Go live'}
              </button>
            )}
            <button className="soft" onClick={stop}>
              <Square />
              {active ? 'End broadcast' : 'Cancel'}
            </button>
            {active && typeof MediaRecorder !== 'undefined' && (
              <button className="soft" onClick={recording ? stopRecording : startRecording}>
                {recording ? 'Finish recording' : 'Record a clip'}
              </button>
            )}
          </div>
          {active && (
            <>
              <small>
                Clips stay on this device. Each stops after five minutes or about 32 MB. Save before closing
                or recording another.
              </small>
              <label>
                Question on screen
                <select
                  value={live?.focus || ''}
                  onChange={async (e) => {
                    try {
                      await post('focus', { message: e.target.value || null });
                      await room();
                    } catch {
                      fail('Unable to change the question.');
                    }
                  }}
                >
                  <option value="">No featured question</option>
                  {data?.messages
                    .filter((m) => m.topic === 'Q&A')
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.body}
                      </option>
                    ))}
                </select>
              </label>
            </>
          )}
        </>
      )}
      {url && (
        <a className="btn" href={url} download="campus-clip">
          Save recording
        </a>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}
