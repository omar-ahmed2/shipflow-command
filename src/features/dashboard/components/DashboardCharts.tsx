import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Calendar } from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { ChartTooltip } from '@/features/dashboard/components/ChartTooltip';

interface DashboardChartsProps {
  shipments: any[];
  areaChartData: any[];
  statusData: any[];
}

/** الشحنات آخر 30 يوم، وتوزيع الحالات */
const DashboardCharts: React.FC<DashboardChartsProps> = ({ shipments, areaChartData, statusData }) => {
  const { t } = useTheme();

  return (
    <>
  {shipments.length > 0 && (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="admin-card p-6 lg:col-span-3">
        <h3 className="text-sm font-semibold mb-6 flex items-center"><Calendar className="w-4 h-4 me-2 text-primary" /> {t.shipmentsLast30}</h3>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4F8EF7" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#4F8EF7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} dx={-10} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: '3 3', opacity: 0.2 }} />
              <Area type="monotone" name={t.totalShipments} dataKey="created" stroke="#4F8EF7" strokeWidth={3} fill="url(#colorCreated)" activeDot={{ r: 6, fill: '#4F8EF7', stroke: 'hsl(var(--background))', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="admin-card p-6 lg:col-span-2">
        <h3 className="text-sm font-semibold mb-6 flex items-center"><PieChart className="w-4 h-4 me-2 text-primary" /> {t.statusDistribution}</h3>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie 
                data={statusData} 
                cx="50%" 
                cy="50%" 
                innerRadius={65} 
                outerRadius={90} 
                paddingAngle={5}
                dataKey="value"
                strokeWidth={0}
              >
                {statusData.map((entry: any, i) => <Cell key={i} fill={entry.color} className="hover:opacity-80 transition-opacity duration-300" />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                formatter={(value) => <span className="text-xs font-medium text-foreground">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )}
    </>
  );
};

export default DashboardCharts;
