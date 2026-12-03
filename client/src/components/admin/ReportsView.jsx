import React, { useMemo, useState } from 'react';
import {
  FileUp,
  Bot,
  HelpCircle,
  Gamepad2,
  Download,
  FileSpreadsheet,
  Search,
} from 'lucide-react';

const STATUS_BADGE = {
  Success: 'bg-[#DCFCE7] text-[#15803D]',
  Flagged: 'bg-[#FEF3C7] text-[#B45309]',
  Error: 'bg-[#FEE2E2] text-[#B91C1C]',
};

export default function ReportsView({ auditLogs, onLogAction, onNotify }) {
  const [range, setRange] = useState('30 Days');
  const [logSearch, setLogSearch] = useState('');

  const mult = range === '7 Days' ? 0.28 : range === 'Custom' ? 1.45 : 1;

  const filteredLogs = useMemo(() => {
    if (!logSearch.trim()) return auditLogs;
    const q = logSearch.toLowerCase();
    return auditLogs.filter(
      (l) =>
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        l.status.toLowerCase().includes(q)
    );
  }, [auditLogs, logSearch]);

  const handleExportCsv = async () => {
    const header = 'Actor,Action,Target,Timestamp,Status\n';
    const rows = filteredLogs
      .map(
        (l) =>
          `"${l.actor.replace(/"/g, '""')}","${l.action.replace(/"/g, '""')}","${l.target.replace(/"/g, '""')}","${l.timestamp}","${l.status}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = `prepify_usage_${range.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    await onLogAction?.({
      actor: 'Admin',
      action: `Exported ${range} usage CSV`,
      target: filename,
      status: 'Success',
    });
    onNotify?.(`Exported ${filename}`);
  };

  const handleExportPdf = async () => {
    await onLogAction?.({
      actor: 'Admin',
      action: `Exported ${range} system report PDF`,
      target: 'prepify_system_report.pdf',
      status: 'Success',
    });
    onNotify?.('Opening print dialog for System Report PDF...');
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-[#0B1C30] tracking-tight">
              System Reports &amp; Audit Logs
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EEF2FF] text-[#4355D6]">
              Export Ready
            </span>
          </div>
          <p className="text-sm text-[#454654] mt-1">
            Exportable operational records across PDF uploads, AI API usage, quizzes, multiplayer, system health, and admin audits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex bg-white border border-[#E2E8F0] rounded-xl p-1">
            {['7 Days', '30 Days', 'Custom'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  range === r
                    ? 'bg-[#EEF2FF] text-[#4355D6]'
                    : 'text-[#64748B] hover:text-[#0B1C30]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-[#0B1C30] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#4355D6]" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            className="px-3.5 py-2 rounded-xl bg-[#4355D6] hover:bg-[#3446DB] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Top 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Uploads */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Uploads</h2>
              <p className="text-xs text-[#64748B]">PDF &amp; text note ingestion</p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <FileUp className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Total Uploads</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {Math.round(12480 * mult).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Avg File Size</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                2.4 MB
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#F1F5F9]">
            <span className="text-[#64748B]">PDF Parsing</span>
            <span className="font-mono font-semibold">
              <span className="text-[#16A34A]">98.2% ok</span>
              <span className="text-[#94A3B8] mx-1.5">•</span>
              <span className="text-[#DC2626]">{Math.round(224 * mult)} failed</span>
            </span>
          </div>
        </div>

        {/* AI Usage */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">AI Usage</h2>
              <p className="text-xs text-[#64748B]">API calls, tokens &amp; latency</p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#EEF2FF] text-[#4355D6] flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">API Calls</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {Math.round(48920 * mult).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Tokens Used</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {(18.4 * mult).toFixed(1)}M
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Error Rate</div>
              <div className="text-base font-extrabold font-mono text-[#16A34A] mt-0.5">
                0.42%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Response Time</div>
              <div className="text-base font-extrabold font-mono text-[#0B1C30] mt-0.5">
                1.38s avg
              </div>
            </div>
          </div>
        </div>

        {/* Quiz & Game */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Quiz &amp; Game</h2>
              <p className="text-xs text-[#64748B]">Generated sets &amp; attempts</p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Generated</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {Math.round(19340 * mult).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Attempts</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {Math.round(64210 * mult).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Completion</div>
              <div className="text-base font-extrabold font-mono text-[#16A34A] mt-0.5">
                84.6%
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Avg Score</div>
              <div className="text-base font-extrabold font-mono text-[#4355D6] mt-0.5">
                81.4%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Multiplayer + System Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Multiplayer */}
        <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">Multiplayer</h2>
              <p className="text-xs text-[#64748B]">Free-for-All &amp; 5v5 sessions</p>
            </div>
            <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Gamepad2 className="w-4 h-4" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Total Sessions</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                {Math.round(3180 * mult).toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-[11px] text-[#64748B]">Avg Players</div>
              <div className="text-lg font-extrabold font-mono text-[#0B1C30] mt-0.5">
                8.4
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1 border-t border-[#F1F5F9]">
            <span className="text-[#64748B]">Mode Split</span>
            <span className="font-mono font-semibold">
              <span className="text-[#0B1C30]">{Math.round(1240 * mult).toLocaleString()} FFA</span>
              <span className="text-[#94A3B8] mx-1.5">•</span>
              <span className="text-[#4355D6]">{Math.round(1940 * mult).toLocaleString()} 5v5</span>
            </span>
          </div>
        </div>

        {/* System Health & Infrastructure */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0B1C30]">
                System Health &amp; Infrastructure
              </h2>
              <p className="text-xs text-[#64748B]">
                Service availability, error logs, and MongoDB / PDF storage usage.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#15803D]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
              Operational
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-xs text-[#64748B]">System Uptime</div>
              <div className="text-2xl font-extrabold font-mono text-[#16A34A] mt-1">
                99.94%
              </div>
              <div className="text-[11px] text-[#64748B] mt-1">
                0 unplanned outages
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-xs text-[#64748B]">Error Logs (30d)</div>
              <div className="text-2xl font-extrabold font-mono text-[#0B1C30] mt-1">
                16
              </div>
              <div className="text-[11px] font-medium text-[#D97706] mt-1">
                14 warnings • 2 critical
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFBFD] border border-[#F1F5F9]">
              <div className="text-xs text-[#64748B]">Storage Usage</div>
              <div className="text-2xl font-extrabold font-mono text-[#0B1C30] mt-1">
                42.8 GB
              </div>
              <div className="text-[11px] text-[#64748B] mt-1">
                of 100 GB allocated (42.8%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Log */}
      <div className="bg-white rounded-2xl p-5 border border-[#E5E7EB]/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0B1C30]">Activity Log</h2>
            <p className="text-xs text-[#64748B]">
              Chronological audit trail of admin and system actions.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#757685] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Filter audit log..."
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0B1C30] placeholder-[#757685] focus:outline-none focus:border-[#4355D6]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="text-[10px] font-bold uppercase tracking-wider text-[#757685] border-b border-[#F1F5F9]">
                <th className="py-2.5 pr-3">ACTOR</th>
                <th className="py-2.5 px-3">ACTION</th>
                <th className="py-2.5 px-3">TARGET</th>
                <th className="py-2.5 px-3">TIMESTAMP</th>
                <th className="py-2.5 pl-3 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAFBFD]">
                  <td className="py-3 pr-3 font-semibold text-[#0B1C30]">{log.actor}</td>
                  <td className="py-3 px-3 text-[#454654]">{log.action}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#0B1C30]">
                    {log.target}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#64748B]">
                    {log.timestamp}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_BADGE[log.status] || STATUS_BADGE.Success
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
