import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, useDashboardDaily, money, daily } from '@/lib/money';
import { formatCurrency } from '@/utils/formatters';
import { useTheme } from '@/context/ThemeContext';

/* Three directions on the same data. Each is its own language: a board, a
   document, and a room. None of them is the app's card layout recoloured. */

const useData = () => {
  const { data: shipments = [] } = useQuery<any[]>({ queryKey: ['shipments'], queryFn: () => api.shipments.getAll() });
  const { data: finance } = useFinanceSummary();
  const { data: day } = useDashboardDaily();
  return { shipments, finance, day };
};

const STATUS_AR: Record<string, string> = {
  pending: 'انتظار',
  assigned: 'مخصص',
  out_for_delivery: 'في الطريق',
  delivered: 'تم التسليم',
  returned: 'مرتجع',
  cancelled: 'ملغي',
};

const STATUS_COLOR: Record<string, string> = {
  pending: '#E8B23A',
  assigned: '#5FA8D3',
  out_for_delivery: '#F2C230',
  delivered: '#39B36B',
  returned: '#D9534F',
  cancelled: '#8A8F98',
};

/* ---------------------------------------------- 1. airport board */
export const AirportBoard: React.FC = () => {
  const { shipments, finance, day } = useData();
  const rows = [...shipments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 16);

  return (
    <div dir="rtl" style={{ background: '#0B0B0B', color: '#F5F5F0', minHeight: '100svh', fontFamily: "'JetBrains Mono', monospace" }}>
      <div style={{ borderBottom: '3px solid #F2C230', padding: '18px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: 2, color: '#F2C230' }}>ELMONA</span>
          <span style={{ fontSize: 13, color: '#9A9A93', letterSpacing: 3 }}>لوحة الشحنات</span>
        </div>
        <div style={{ display: 'flex', gap: 34 }}>
          {[
            ['في الطريق', day?.outForDelivery ?? 0],
            ['اتسلمت النهارده', day?.deliveredToday ?? 0],
            ['شحنات النهارده', day?.shipmentsToday ?? 0],
            ['فلوسك', finance?.cashInHand ?? 0],
          ].map(([label, value]) => (
            <div key={String(label)} style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10, color: '#7C7C76', letterSpacing: 1.5 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#F5F5F0' }}>{formatCurrency(Number(value))}</div>
            </div>
          ))}
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15 }}>
        <thead>
          <tr style={{ background: '#151512', color: '#F2C230', fontSize: 11, letterSpacing: 2 }}>
            {['رقم الشحنة', 'العميل', 'المدينة', 'الحالة', 'المطلوب', 'المندوب'].map(h => (
              <th key={h} style={{ textAlign: 'right', padding: '12px 20px', borderBottom: '1px solid #2A2A25', fontWeight: 600 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((s, i) => (
            <tr key={s.id} style={{ background: i % 2 ? '#0F0F0D' : '#0B0B0B', borderBottom: '1px solid #1C1C18' }}>
              <td style={{ padding: '13px 20px', color: '#F2C230', fontWeight: 700, letterSpacing: 1 }}>{s.trackingId}</td>
              <td style={{ padding: '13px 20px' }}>{s.customerName}</td>
              <td style={{ padding: '13px 20px', color: '#B9B9B1' }}>{s.city}</td>
              <td style={{ padding: '13px 20px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: STATUS_COLOR[s.status] ?? '#8A8F98', fontWeight: 700, letterSpacing: 1 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 9, background: STATUS_COLOR[s.status] ?? '#8A8F98', display: 'inline-block' }} />
                  {STATUS_AR[s.status] ?? s.status}
                </span>
              </td>
              <td style={{ padding: '13px 20px', fontWeight: 700 }}>{formatCurrency(s.price)}</td>
              <td style={{ padding: '13px 20px', color: '#B9B9B1' }}>{s.courierName ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ---------------------------------------------- 2. waybill */
export const Waybill: React.FC = () => {
  const { shipments, finance, day } = useData();
  const latest = [...shipments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const Field = ({ label, value, big }: { label: string; value: string; big?: boolean }) => (
    <div style={{ borderBottom: '1px solid #111', paddingBottom: 6 }}>
      <div style={{ fontSize: 10, letterSpacing: 2, color: '#333', fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: big ? 30 : 17, fontWeight: big ? 800 : 600, color: '#111', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
    </div>
  );

  return (
    <div dir="rtl" style={{ background: '#E7E3DA', color: '#141414', minHeight: '100svh', padding: '28px 24px', fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
      <div style={{ maxWidth: 900, margin: '0 auto', background: '#FFFDF8', border: '1px solid #111', boxShadow: '0 2px 0 #111, 0 12px 30px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px double #111', padding: '16px 24px' }}>
          <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 1 }}>ELMONA SHIPPING</div>
          <div style={{ fontSize: 11, letterSpacing: 3, color: '#444' }}>بوليصة تشغيل يومية</div>
          <div style={{ textAlign: 'left', fontSize: 11, color: '#444' }}>
            <div>التاريخ</div>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#111' }}>{new Date().toLocaleDateString('en-GB')}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 28, padding: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
            <Field label="فلوسك" value={formatCurrency(finance?.cashInHand ?? 0)} big />
            <Field label="فلوس الشحن اللي دخلت" value={formatCurrency(finance?.feesEarned ?? 0)} big />
            <Field label="حصص المناديب" value={'− ' + formatCurrency(finance?.courierShares ?? 0)} />
            <Field label="مصروفات كتبتها بنفسك" value={'− ' + formatCurrency(finance?.manualExpenses ?? 0)} />
            <Field label="فلوس لسه مع المناديب" value={formatCurrency(finance?.custodyOutstanding ?? 0)} />
            <Field label="فلوس لسه للتجار" value={formatCurrency(finance?.merchantPayable ?? 0)} />
          </div>

          <div style={{ borderRight: '1px dashed #999', paddingRight: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ border: '1px solid #111', padding: 10, textAlign: 'center' }}>
              <div style={{ fontSize: 9, letterSpacing: 2, color: '#555' }}>إجمالي الشحنات</div>
              <div style={{ fontSize: 34, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>{shipments.length}</div>
            </div>
            <div style={{ fontSize: 12, lineHeight: 2 }}>
              <div>في الطريق: <b>{day?.outForDelivery ?? 0}</b></div>
              <div>اتسلمت النهارده: <b>{day?.deliveredToday ?? 0}</b></div>
              <div>شحنات النهارده: <b>{day?.shipmentsToday ?? 0}</b></div>
              <div>فلوس اتحصّلت النهارده: <b>{formatCurrency(day?.collectedToday ?? 0)}</b></div>
            </div>
            <div style={{ marginTop: 'auto', transform: 'rotate(-8deg)', border: '3px solid #B03A2E', color: '#B03A2E', padding: '6px 12px', textAlign: 'center', fontWeight: 900, letterSpacing: 2, fontSize: 13, opacity: 0.85 }}>
              {latest ? (STATUS_AR[latest.status] ?? 'قيد التشغيل') : 'قيد التشغيل'}
              <div style={{ fontSize: 9, letterSpacing: 1, fontWeight: 600 }}>{latest?.trackingId ?? ''}</div>
            </div>
          </div>
        </div>

        {/* line items: a waybill lists what is on it */}
        <div style={{ borderTop: '2px solid #111', padding: '0 24px 8px' }}>
          <div style={{ fontSize: 10, letterSpacing: 3, color: '#333', fontWeight: 700, padding: '10px 0 6px' }}>الشحنات</div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #111' }}>
                {['رقم الشحنة', 'العميل', 'المدينة', 'الحالة', 'المطلوب'].map(h => (
                  <th key={h} style={{ textAlign: 'right', padding: '4px 0', fontWeight: 700, color: '#111' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...shipments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 9).map(s2 => (
                <tr key={s2.id} style={{ borderBottom: '1px dotted #BBB' }}>
                  <td style={{ padding: '6px 0', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{s2.trackingId}</td>
                  <td style={{ padding: '6px 0' }}>{s2.customerName}</td>
                  <td style={{ padding: '6px 0' }}>{s2.city}</td>
                  <td style={{ padding: '6px 0', fontWeight: 700, color: STATUS_COLOR[s2.status] ?? '#333' }}>{STATUS_AR[s2.status] ?? s2.status}</td>
                  <td style={{ padding: '6px 0', fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>{formatCurrency(s2.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ borderTop: '1px dashed #999', padding: '14px 24px', fontSize: 10, color: '#333', display: 'flex', justifyContent: 'space-between' }}>
          <span>ELMONA SHIPPING — Ismailia</span>
          <span style={{ letterSpacing: 6 }}>||| |||| || ||||| |||</span>
          <span>نموذج W-01</span>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------- 3. control room */
export const ControlRoom: React.FC = () => {
  const { shipments, finance, day } = useData();
  const alerts = [
    { label: money.merchantPayable.label, value: finance?.merchantPayable ?? 0, note: money.merchantPayable.note },
    { label: money.custodyOutstanding.label, value: finance?.custodyOutstanding ?? 0, note: money.custodyOutstanding.note },
  ].filter(a => a.value > 0);

  return (
    <div dir="rtl" style={{ background: '#F1F2F4', minHeight: '100svh', padding: 24, fontFamily: "'IBM Plex Sans Arabic', sans-serif", color: '#14161A' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ fontSize: 13, letterSpacing: 4, color: '#6B7280', fontWeight: 700 }}>غرفة التحكم</div>
        <div style={{ fontSize: 12, color: '#6B7280' }}>{new Date().toLocaleDateString('en-GB')}</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16 }}>
        <div style={{ background: '#FFF', border: '1px solid #DDE0E4', padding: '28px 30px' }}>
          <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 700 }}>{money.cashInHand.label}</div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: -2 }}>
            {formatCurrency(finance?.cashInHand ?? 0)}
          </div>
          <div style={{ fontSize: 12, color: '#6B7280', marginTop: 8 }}>{money.cashInHand.note}</div>
          <div style={{ display: 'flex', gap: 28, marginTop: 24, borderTop: '1px solid #E5E7EB', paddingTop: 16 }}>
            {[
              [money.feesEarned.label, formatCurrency(finance?.feesEarned ?? 0)],
              [money.courierShares.label, '− ' + formatCurrency(finance?.courierShares ?? 0)],
              [money.manualExpenses.label, '− ' + formatCurrency(finance?.manualExpenses ?? 0)],
            ].map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: 11, color: '#6B7280' }}>{l}</div>
                <div style={{ fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {alerts.length === 0 ? (
            <div style={{ background: '#FFF', border: '1px solid #DDE0E4', padding: 22, fontSize: 13, color: '#6B7280' }}>مفيش تنبيهات</div>
          ) : alerts.map(a => (
            <div key={a.label} style={{ background: '#FDECEC', border: '1px solid #F3B7B3', borderRight: '6px solid #D64545', padding: '18px 20px' }}>
              <div style={{ fontSize: 12, color: '#8C2F2B', fontWeight: 700 }}>{a.label}</div>
              <div style={{ fontSize: 40, fontWeight: 900, color: '#B03A2E', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{formatCurrency(a.value)}</div>
              <div style={{ fontSize: 11, color: '#8C2F2B' }}>{a.note}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginTop: 16 }}>
        {[
          [daily.shipmentsToday.label, String(day?.shipmentsToday ?? 0)],
          [daily.outForDelivery.label, String(day?.outForDelivery ?? 0)],
          [daily.deliveredToday.label, String(day?.deliveredToday ?? 0)],
          [daily.collectedToday.label, formatCurrency(day?.collectedToday ?? 0)],
        ].map(([l, v]) => (
          <div key={l} style={{ background: '#FFF', border: '1px solid #DDE0E4', padding: '20px 22px' }}>
            <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>{l}</div>
            <div style={{ fontSize: 40, fontWeight: 800, fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ background: '#FFF', border: '1px solid #DDE0E4', marginTop: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 22px', borderBottom: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#374151', letterSpacing: 1 }}>آخر الشحنات</div>
          <div style={{ fontSize: 11, color: '#6B7280' }}>{shipments.length} شحنة في النظام</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {[...shipments].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6).map((s2, i) => (
            <div key={s2.id} style={{ padding: '14px 22px', borderBottom: '1px solid #EEF0F2', borderLeft: i % 3 === 2 ? 'none' : '1px solid #EEF0F2' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 700, fontVariantNumeric: 'tabular-nums', color: '#14161A' }}>{s2.trackingId}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: STATUS_COLOR[s2.status] ?? '#6B7280' }}>{STATUS_AR[s2.status] ?? s2.status}</span>
              </div>
              <div style={{ fontSize: 12, color: '#4B5563', marginTop: 3 }}>{s2.customerName} — {s2.city}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
