import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { Activity, MapPin } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import { ChartTooltip } from '@/features/dashboard/components/ChartTooltip';

const COLORS = ['#4F8EF7', '#A78BFA', '#10B981', '#F59E0B', '#EC4899', '#06B6D4', '#8B5CF6'];

interface ReportsChartsProps {
  weeklyGrowthData: any[];
  governorateData: any[];
}

/** الرسوم البيانية الرئيسية في شاشة التقارير */
const ReportsCharts: React.FC<ReportsChartsProps> = ({ weeklyGrowthData, governorateData }) => {
  const { t } = useTheme();

  return (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
    {/* Weekly Growth Chart */}
    <div className="admin-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          {t.weeklyGrowth}
        </h3>
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={weeklyGrowthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F8EF7" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#4F8EF7" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="count" name="عدد الشحنات" stroke="#4F8EF7" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Top Governorates Chart */}
    <div className="admin-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <MapPin className="w-5 h-5 text-fuchsia-500" />
          {t.topGovernorates}
        </h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={governorateData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {governorateData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {governorateData.map((item, index) => (
            <div key={item.name} className="flex items-center justify-between group">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-sm font-medium">{item.name}</span>
              </div>
              <span className="text-xs font-mono-nums font-bold bg-muted px-2 py-1 rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">{item.value} شحنة</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
  );
};

export default ReportsCharts;
