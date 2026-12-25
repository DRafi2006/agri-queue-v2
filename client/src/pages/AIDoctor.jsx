import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { m } from 'motion/react';
import { Camera, CircleAlert, Focus, Leaf, PhoneCall, ScanSearch, Sun, X } from 'lucide-react';
import api from '../utils/api';
import { PageHeader } from '../components/ui';
import './pages.css';

/** Shrinks the photo on the phone first: a 6 MB picture becomes about 200 KB, which matters on 2G/3G. */
async function shrink(file, max = 1280) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * k);
    canvas.height = Math.round(img.height * k);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally { URL.revokeObjectURL(url); }
}

export default function AIDoctor() {
  const { t, i18n } = useTranslation();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pick = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };
  const reset = () => { setFile(null); setPreview(null); setResult(null); };
  const analyze = async () => {
    setBusy(true);
    setResult(null);
    try {
      const base64Image = await shrink(file).catch(() => null); // some phones save photos in a form browsers cannot open
      if (!base64Image) setResult({ code: 'bad_photo' });
      else setResult((await api.post('/doctor/analyze', { base64Image, language: i18n.resolvedLanguage }, { timeout: 60000 })).data);
    } catch (err) {
      const code = err.response?.data?.code;
      setResult({ code: ['bad_photo', 'busy'].includes(code) ? code : 'down' });
    }
    setBusy(false);
  };
  const healthy = result?.status === 'healthy';
  const note = result && (result.code || (['not_plant', 'unclear'].includes(result.status) ? result.status : null));

  return (
    <div className="page">
      <div className="container narrow">
        <PageHeader title={t('ai_doctor.title')} subtitle={t('ai_doctor.sub')} />
        {!preview ? (
          <>
            <div className="drop"><input type="file" accept="image/*" onChange={pick} aria-label={t('ai_doctor.take')} /><Camera size={64} strokeWidth={1.5} aria-hidden /><h2>{t('ai_doctor.take')}</h2><p className="muted">{t('ai_doctor.take_sub')}</p></div>
            <ul className="tips">{[[Sun, 'tip1'], [Focus, 'tip2'], [Leaf, 'tip3']].map(([Icon, k]) => <li key={k}><Icon size={32} aria-hidden />{t(`ai_doctor.${k}`)}</li>)}</ul>
          </>
        ) : (
          <>
            <div className="scan"><img src={preview} alt={t('ai_doctor.photo')} />{busy && <span className="beam" aria-hidden />}{!busy && <button type="button" className="icon-btn" onClick={reset} aria-label={t('common.close')}><X aria-hidden /></button>}</div>
            {!result && <button type="button" className="btn btn-accent btn-lg btn-block" onClick={analyze} disabled={busy}>{busy ? <><span className="spinner-sm" /> {t('ai_doctor.checking')}</> : <><ScanSearch aria-hidden /> {t('ai_doctor.analyze')}</>}</button>}
            {result && (
              <m.section className="card finding" role="status" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
                {note ? (
                  <><h2>{t(`ai_doctor.${note}`)}</h2><p>{t(`ai_doctor.${note}_sub`)}</p>{['down', 'busy'].includes(note) && <button type="button" className="btn btn-primary" onClick={analyze}>{t('common.retry')}</button>}</>
                ) : (
                  <>
                    <div><span className={`badge ${healthy ? 'badge-success' : 'badge-error'}`}>{t(healthy ? 'ai_doctor.healthy' : 'ai_doctor.problem')}</span><h2 style={{ marginTop: 10 }}>{(!healthy && result.disease) || result.crop || t('ai_doctor.healthy')}</h2></div>
                    <dl>{result.crop && <div><dt>{t('prices.crop')}</dt><dd>{result.crop}</dd></div>}<div><dt>{t('ai_doctor.sure')}</dt><dd>{t(`queue.${result.confidence}`)}</dd></div></dl>
                    {[['signs', result.signs], ['remedy', result.recommendation], ['prevent', result.prevention]].map(([k, body]) => body && <div key={k} className="advice-text"><h3>{t(`ai_doctor.${k}`)}</h3><p>{body}</p></div>)}
                  </>
                )}
                <div className="row wrap"><button type="button" className="btn btn-secondary" onClick={reset}><Camera aria-hidden /> {t('ai_doctor.another')}</button><a href="tel:18001801551" className="btn btn-secondary"><PhoneCall aria-hidden /> {t('ai_doctor.call')}</a></div>
              </m.section>
            )}
          </>
        )}
        <p className="note" style={{ marginTop: 24 }}><CircleAlert size={22} aria-hidden /> {t('ai_doctor.disclaimer').replace(/^⚠️\s*/, '')}</p>
      </div>
    </div>
  );
}
