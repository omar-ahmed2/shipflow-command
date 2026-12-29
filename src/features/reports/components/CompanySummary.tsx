import React from 'react';
import { Package, CircleDollarSign, Store } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { MoneyRow } from '@/features/reports/components/MoneyRow';
import { SummaryBlock } from '@/features/reports/components/SummaryBlock';
import { SummaryCard } from '@/features/reports/components/SummaryCard';

interface CompanySummaryProps {
  money: any;
  finance: any;
  shipments: any[];
}

/** ملخص الشركة أعلى التقارير: الشحنات، المكسب، والمتاجر */
const CompanySummary: React.FC<CompanySummaryProps> = ({ money, finance, shipments }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <SummaryCard
        label={money.totalVolume.label}
        note={money.totalVolume.note}
        value={(finance?.feesEarned ?? 0) + (finance?.merchantEarnings ?? 0)}
        tone="primary"
      />
      <SummaryCard
        label={money.merchantEarnings.label}
        note={money.merchantEarnings.note}
        value={finance?.merchantEarnings ?? 0}
        tone="emerald"
      />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <SummaryBlock title="الشحنات" icon={Package}>
        <MoneyRow label={money.shipmentsTotal.label} note={money.shipmentsTotal.note} value={String(shipments.length)} />
        <MoneyRow label={money.shipmentsDelivered.label} note={money.shipmentsDelivered.note} value={String(shipments.filter(s => s.status === 'delivered').length)} />
        <MoneyRow label={money.shipmentsReturned.label} note={money.shipmentsReturned.note} value={String(shipments.filter(s => s.status === 'returned').length)} />
        <MoneyRow label={money.shipmentsInTransit.label} note={money.shipmentsInTransit.note} value={String(shipments.filter(s => ['assigned', 'out_for_delivery'].includes(s.status)).length)} />
        <MoneyRow label={money.shipmentsCancelled.label} note={money.shipmentsCancelled.note} value={String(shipments.filter(s => s.status === 'cancelled').length)} />
        <MoneyRow label={money.cashCollected.label} note={money.cashCollected.note} value={formatCurrency(finance?.cashCollected ?? 0)} />
        <MoneyRow label={money.paidOut.label} note={money.paidOut.note} value={formatCurrency(finance?.paidOut ?? 0)} />
      </SummaryBlock>

      <SummaryBlock title="مكسبك" icon={CircleDollarSign}>
        <MoneyRow label={money.feesEarned.label} note={money.feesEarned.note} value={formatCurrency(finance?.feesEarned ?? 0)} strong />
        <MoneyRow label={money.deliveryFees.label} note={money.deliveryFees.note} value={formatCurrency(finance?.deliveryFees ?? 0)} sub />
        <MoneyRow label={money.returnFees.label} note={money.returnFees.note} value={formatCurrency(finance?.returnFees ?? 0)} sub />
        <MoneyRow label={money.otherIncome.label} note={money.otherIncome.note} value={formatCurrency(finance?.otherIncome ?? 0)} sub />
        <MoneyRow label={money.totalExpenses.label} note={money.totalExpenses.note} value={formatCurrency(finance?.totalExpenses ?? 0)} strong />
        <MoneyRow label={money.courierShares.label} note={money.courierShares.note} value={formatCurrency(finance?.courierShares ?? 0)} sub />
        <MoneyRow label={money.manualExpenses.label} note={money.manualExpenses.note} value={formatCurrency(finance?.manualExpenses ?? 0)} sub />
        {(finance?.openingAdjustments ?? 0) > 0 && (
          <MoneyRow label={money.openingAdjustment.label} note={money.openingAdjustment.note} value={formatCurrency(finance?.openingAdjustments ?? 0)} sub />
        )}
        <MoneyRow label={money.netProfit.label} negLabel="عليك" note={money.netProfit.note} negNote={money.netProfit.noteNeg} value={finance?.netProfit ?? 0} strong />
        <MoneyRow label="يعني كام في إيدك" negLabel="يعني كام عليك" note="اللي في إيدك دلوقتي: الكاش اللي دخل ناقص اللي طلع" negNote={money.cashInHand.noteNeg} value={finance?.cashInHand ?? 0} />
        <MoneyRow label={money.custodyOutstanding.label} negLabel="المناديب عليهم" note={money.custodyOutstanding.note} negNote={money.custodyOutstanding.noteNeg} value={finance?.custodyOutstanding ?? 0} />
      </SummaryBlock>

      <SummaryBlock title="المتاجر" icon={Store}>
        <MoneyRow label={money.merchantCount.label} note={money.merchantCount.note} value={String(finance?.merchantCount ?? 0)} />
        <MoneyRow label={money.merchantEarnings.label} note={money.merchantEarnings.note} value={formatCurrency(finance?.merchantEarnings ?? 0)} strong />
        <MoneyRow label={money.merchantPaid.label} note={money.merchantPaid.note} value={formatCurrency(finance?.merchantPaid ?? 0)} />
        <MoneyRow label={money.merchantPayable.label} negLabel="المتاجر عليهم" note={money.merchantPayable.note} negNote={money.merchantPayable.noteNeg} value={finance?.merchantPayable ?? 0} strong />
      </SummaryBlock>
    </div>
  </div>
);

export default CompanySummary;
