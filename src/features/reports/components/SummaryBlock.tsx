import React from 'react';

export const SummaryBlock: React.FC<{ title: string; icon: any; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
  <div className="admin-card p-5">
    <h3 className="text-sm font-bold mb-3 flex items-center gap-2 pb-3 border-b border-border/50">
      <Icon className="w-4 h-4 text-primary" /> {title}
    </h3>
    <div className="divide-y divide-border/40">{children}</div>
  </div>
);
