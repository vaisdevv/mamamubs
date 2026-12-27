export type Signal = { id?: string; peer?: string; offer?: string; answer?: string };
export async function signal(
  csrf: string,
  data: Record<string, unknown>,
  keepalive = false,
): Promise<Signal> {
  const r = await fetch('/api/live', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-csrf': csrf },
    body: JSON.stringify(data),
    cache: 'no-store',
    keepalive,
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok)
    throw Error(
      r.status === 409
        ? 'Another session is active or this one has ended.'
        : r.status === 401 || r.status === 403
          ? 'Check access and sign in again.'
          : 'Could not connect. Please retry.',
    );
  return r.json();
}
// Complete ICE gathering before sending one offer. Media travels over the peer connection.
export async function describe(pc: RTCPeerConnection, description: RTCSessionDescriptionInit) {
  await pc.setLocalDescription(description);
  if (pc.iceGatheringState !== 'complete')
    await new Promise<void>((resolve) => {
      const finish = () => {
        clearTimeout(t);
        pc.removeEventListener('icegatheringstatechange', changed);
        resolve();
      };
      const changed = () => {
        if (pc.iceGatheringState === 'complete') finish();
      };
      const t = setTimeout(finish, 3500);
      pc.addEventListener('icegatheringstatechange', changed);
    });
  if (!pc.localDescription?.sdp) throw Error('No media description available.');
  return pc.localDescription.sdp;
}
export function connected(pc: RTCPeerConnection) {
  return new Promise<void>((resolve, reject) => {
    const check = () => {
      if (pc.connectionState === 'connected') {
        clearTimeout(t);
        pc.removeEventListener('connectionstatechange', check);
        resolve();
      }
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') stop();
    };
    const stop = () => {
      clearTimeout(t);
      pc.removeEventListener('connectionstatechange', check);
      reject(Error('Unable to establish a media connection.'));
    };
    const t = setTimeout(stop, 15000);
    pc.addEventListener('connectionstatechange', check);
    check();
  });
}
export function sendTracks(stream: MediaStream) {
  const pc = new RTCPeerConnection();
  for (const track of stream.getTracks())
    pc.addTransceiver(track, { direction: 'sendonly', streams: [stream] });
  return pc;
}
