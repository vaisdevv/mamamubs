// Shared by the asset compiler, the plain Node release check and the request handlers.
export function deploymentMode() {
  const { APP_MODE, VERCEL_ENV, VERCEL, PREVIEW_CODE, PREVIEW_EXTRAS, LOCAL_CONTACT_DEMO } = process.env;
  const target = VERCEL_ENV === 'production' || VERCEL_ENV === 'preview' ? VERCEL_ENV : undefined;
  const mode = APP_MODE || target || 'local';
  if (target && mode !== target)
    throw Error(`APP_MODE conflicts with Vercel ${target}. Remove APP_MODE or set it to ${target}.`);
  if (mode === 'local' && (VERCEL || VERCEL_ENV)) throw Error('APP_MODE=local is limited to loopback.');
  if (!['local', 'preview', 'production'].includes(mode)) throw Error('Unknown APP_MODE.');
  if (mode === 'production') {
    if (PREVIEW_CODE) throw Error('Remove PREVIEW_CODE from Production.');
    if (PREVIEW_EXTRAS === 'true') throw Error('Disable PREVIEW_EXTRAS in Production.');
    if (LOCAL_CONTACT_DEMO === 'true') throw Error('Disable LOCAL_CONTACT_DEMO in Production.');
  }
  return mode;
}
