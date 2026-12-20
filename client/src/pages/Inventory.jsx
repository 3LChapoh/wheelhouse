import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import VehicleCard from '../components/VehicleCard';

const TYPES = [['', 'All'], ['car', 'Cars'], ['motorbike', 'Motorbikes'], ['bicycle', 'Bicycles']];
const LIST = [['', 'Buy or rent'], ['sale', 'For sale'], ['rent', 'For rent']];

export default function Inventory() {
  const [sp, setSp] = useSearchParams();
  const [items, setItems] = useState(null);
  const type = sp.get('type') || '', listing = sp.get('listing') || '', custom = sp.get('custom') || '';
  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n); };

  useEffect(() => {
    setItems(null);
    const q = new URLSearchParams();
    if (type) q.set('type', type);
    if (listing) q.set('listing', listing);
    if (custom) q.set('isCustom', 'true');
    api('/vehicles?' + q).then(data => setItems(data.vehicles || [])).catch(() => setItems([]));
  }, [type, listing, custom]);

  return (
    <section><div className="wrap">
      <div className="sec-head"><h2>Inventory</h2></div>
      <div className="chips">
        {TYPES.map(([v, l]) => <button key={l} className={'chip' + (type === v ? ' on' : '')} onClick={() => set('type', v)}>{l}</button>)}
      </div>
      <div className="chips">
        {LIST.map(([v, l]) => <button key={l} className={'chip' + (listing === v ? ' on' : '')} onClick={() => set('listing', v)}>{l}</button>)}
        <button className={'chip' + (custom ? ' on' : '')} onClick={() => set('custom', custom ? '' : 'true')}>Custom only</button>
      </div>
      {!items ? <div className="empty">Loading…</div>
        : items.length === 0 ? <div className="empty">Nothing matches those filters.</div>
        : <div className="grid">{items.map(v => <VehicleCard key={v._id} v={v} />)}</div>}
    </div></section>
  );
}
