import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera } from 'lucide-react';
import { readQr, tokenCodeFrom } from '../utils/qr';

/** Live camera that reads a token's QR code. Browsers only open the camera on https, so a photo works as well. */
export default function QrScanner({ onCode }) {
  const { t } = useTranslation();
  const video = useRef(null);
  const found = useRef(onCode);
  found.current = onCode;
  const [problem, setProblem] = useState(null);
  const [noCode, setNoCode] = useState(false);

  useEffect(() => {
    let stopped = false;
    let stream;
    let timer;
    const look = async () => {
      const v = video.current;
      const code = tokenCodeFrom(v && await readQr(v, v.videoWidth, v.videoHeight).catch(() => null));
      if (stopped) return;
      if (code) found.current(code); else timer = setTimeout(look, 180);
    };
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (e) {
        if (!stopped) setProblem(e.name === 'NotAllowedError' ? 'cam_blocked' : 'cam_none');
        return;
      }
      if (stopped) { stream.getTracks().forEach((track) => track.stop()); return; }
      video.current.srcObject = stream;
      await video.current.play().catch(() => {});
      look();
    })();
    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const fromPhoto = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setNoCode(false);
    let code = null;
    try {
      const picture = await createImageBitmap(file);
      for (const size of [800, 1600]) code ||= tokenCodeFrom(await readQr(picture, picture.width, picture.height, size));
    } catch { /* not a picture */ }
    if (code) found.current(code); else setNoCode(true);
  };

  return (
    <div className="stack">
      {problem ? <p className="note note-warn" role="alert">{t(`staff.${problem}`)}</p> : (
        <>
          <div className="scan-view"><video ref={video} muted playsInline /><i aria-hidden /></div>
          <p className="muted">{t('staff.scan_hint')}</p>
        </>
      )}
      {noCode && <p className="note note-error" role="alert">{t('staff.no_code')}</p>}
      <label className={`btn ${problem ? 'btn-accent' : 'btn-secondary'} photo-btn`}>
        <Camera aria-hidden /> {t('staff.photo')}
        <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={fromPhoto} />
      </label>
    </div>
  );
}
