import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { PageHeader, Stagger, StaggerItem } from '../components/ui';
import { VEHICLES, VehicleArt } from '../components/Vehicles';
import { rupees } from '../utils/format';
import './pages.css';

export default function Transport() {
  const { t } = useTranslation();
  return (
    <div className="page">
      <div className="container">
        <PageHeader title={t('transport.title')} subtitle={t('transport.sub')} />
        <Stagger className="grid-3">
          {VEHICLES.map((v) => (
            <StaggerItem key={v.id} className="card vehicle">
              <div className="vehicle-art"><VehicleArt id={v.id} /></div>
              <div className="card-body">
                <h2>{t(`transport.v_${v.id}`)}</h2>
                <p className="chips">{v.tags.map((k) => <span key={k} className="badge badge-primary">{t(`transport.t_${k}`)}</span>)}</p>
                <p className="fare num">{rupees(v.price)} <small>{t('transport.per_trip')}</small></p>
                <Link to="/book-transport" state={{ vehicleName: v.name }} className="btn btn-primary btn-block">{t('transport.choose')} <ArrowRight className="go" aria-hidden /></Link>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <div className="stack" style={{ marginTop: 22 }}>
          <p className="note"><Info size={22} aria-hidden /> {t('transport.fare_note')}</p>
          <p className="note"><Info size={22} aria-hidden /> {t('transport.list_soon')}</p>
        </div>
      </div>
    </div>
  );
}
