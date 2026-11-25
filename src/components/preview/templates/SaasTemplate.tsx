import type { CSSProperties } from 'react';
import { useState } from 'react';
import { useDesignSystemStore } from '@/store/useDesignSystemStore';

const roleStyle = (
  role: 'h1' | 'h2' | 'h3' | 'h4' | 'subtitle' | 'body' | 'eyebrow' | 'button' | 'mono',
): CSSProperties => ({
  fontFamily: `var(--font-${role})`,
  fontSize: `var(--text-${role})`,
  fontWeight: `var(--weight-${role})` as unknown as number,
  lineHeight: `var(--leading-${role})`,
  letterSpacing: `var(--tracking-${role})`,
  textTransform: `var(--transform-${role})` as CSSProperties['textTransform'],
});

const KPI_CARDS = [
  { label: 'Monthly Volume', value: '$184,920', delta: '+14.2%', status: 'success' },
  { label: 'Active Seats', value: '2,418', delta: '+6.8%', status: 'info' },
  { label: 'Error Budget', value: '99.94%', delta: '2 alerts', status: 'warning' },
  { label: 'Failed Webhooks', value: '12', delta: 'Action req.', status: 'danger' },
] as const;

const ROWS = [
  { id: 'INV-4091', customer: 'Northstar Labs', amount: '$4,200.00', status: 'Paid', tone: 'success' },
  { id: 'INV-4092', customer: 'Kestrel Systems', amount: '$1,850.00', status: 'Pending', tone: 'warning' },
  { id: 'INV-4093', customer: 'Vespera AI', amount: '$9,600.00', status: 'Review', tone: 'info' },
  { id: 'INV-4094', customer: 'Helios Freight', amount: '$740.00', status: 'Overdue', tone: 'danger' },
] as const;

const STATUS_VAR: Record<'success' | 'warning' | 'danger' | 'info', string> = {
  success: 'var(--color-status-success)',
  warning: 'var(--color-status-warning)',
  danger: 'var(--color-status-danger)',
  info: 'var(--color-status-info)',
};

export function SaasTemplate() {
  const brandName = useDesignSystemStore((s) => s.meta.name) || 'Acme Console';
  const [workspaceName, setWorkspaceName] = useState('Production EU-West');
  const [strictMode, setStrictMode] = useState(true);

  return (
    <div className="elora-cq-sidebar min-h-[560px]">
      {/* Sidebar */}
      <aside
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderRight: '1px solid var(--color-border-subtle)',
          padding: 'var(--space-md)',
          gap: 'var(--space-md)',
        }}
        className="flex flex-col"
      >
        <div className="flex items-center justify-between gap-2">
          <span style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
            {brandName}
          </span>
          <span
            style={{
              ...roleStyle('mono'),
              backgroundColor: 'var(--color-accent-subtle)',
              color: 'var(--color-accent-default)',
              borderRadius: 'var(--radius-badge)',
              padding: '2px var(--space-2xs)',
            }}
          >
            v2.4
          </span>
        </div>

        <nav style={{ gap: 'var(--space-3xs)' }} className="flex flex-col">
          {['Overview', 'Deployments', 'Billing', 'Access Control', 'Audit Log'].map(
            (item, idx) => (
              <div
                key={item}
                style={{
                  borderRadius: 'var(--radius-button)',
                  padding: 'var(--space-2xs) var(--space-xs)',
                  backgroundColor: idx === 0 ? 'var(--color-accent-subtle)' : 'transparent',
                  color:
                    idx === 0
                      ? 'var(--color-accent-default)'
                      : 'var(--color-text-secondary)',
                  fontWeight: idx === 0 ? 600 : 400,
                }}
              >
                {item}
              </div>
            ),
          )}
        </nav>
      </aside>

      {/* Main Content */}
      <div style={{ padding: 'var(--space-lg)', gap: 'var(--space-lg)' }} className="flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span style={{ ...roleStyle('eyebrow'), color: 'var(--color-text-muted)' }}>
              Workspace Telemetry
            </span>
            <h2 style={{ ...roleStyle('h2'), color: 'var(--color-text-primary)' }}>
              Operations Overview
            </h2>
          </div>
          <div style={{ gap: 'var(--space-xs)' }} className="flex items-center">
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-2xs) var(--space-sm)',
                ...roleStyle('button'),
              }}
            >
              Download CSV
            </button>
            <button
              type="button"
              style={{
                backgroundColor: 'var(--color-accent-default)',
                color: 'var(--color-accent-foreground)',
                borderRadius: 'var(--radius-button)',
                padding: 'var(--space-2xs) var(--space-sm)',
                ...roleStyle('button'),
              }}
            >
              + New Policy
            </button>
          </div>
        </div>

        {/* KPI Grid */}
        <div style={{ gap: 'var(--space-sm)' }} className="elora-cq-grid-4">
          {KPI_CARDS.map((kpi) => (
            <div
              key={kpi.label}
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border-subtle)',
                borderRadius: 'var(--radius-card)',
                padding: 'var(--space-sm)',
                gap: 'var(--space-3xs)',
              }}
              className="flex flex-col"
            >
              <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82em' }}>
                {kpi.label}
              </span>
              <span style={{ ...roleStyle('h3'), color: 'var(--color-text-primary)' }}>
                {kpi.value}
              </span>
              <span
                style={{
                  ...roleStyle('mono'),
                  color: STATUS_VAR[kpi.status],
                }}
              >
                {kpi.delta}
              </span>
            </div>
          ))}
        </div>

        {/* Controls & Status Alert */}
        <div style={{ gap: 'var(--space-md)' }} className="elora-cq-grid-2">
          <div
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-md)',
              gap: 'var(--space-sm)',
            }}
            className="flex flex-col"
          >
            <h3 style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
              Environment Controls
            </h3>

            <label className="flex flex-col gap-1">
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.88em' }}>
                Cluster Name
              </span>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="border border-[var(--color-border-strong)] bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-accent-default)] focus:bg-[var(--color-bg-elevated)]"
                style={{
                  borderRadius: 'var(--radius-input)',
                  padding: 'var(--space-2xs) var(--space-xs)',
                }}
              />
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={strictMode}
                onChange={(e) => setStrictMode(e.target.checked)}
                style={{ accentColor: 'var(--color-accent-default)' }}
              />
              <span style={{ color: 'var(--color-text-secondary)' }}>
                Enforce strict contrast guardrails
              </span>
            </label>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-subtle)',
              borderRadius: 'var(--radius-card)',
              padding: 'var(--space-md)',
              gap: 'var(--space-xs)',
            }}
            className="flex flex-col justify-between"
          >
            <h3 style={{ ...roleStyle('h4'), color: 'var(--color-text-primary)' }}>
              Semantic Status Badges
            </h3>
            <div style={{ gap: 'var(--space-xs)' }} className="flex flex-wrap">
              {(['success', 'warning', 'danger', 'info'] as const).map((status) => (
                <span
                  key={status}
                  style={{
                    border: `1px solid ${STATUS_VAR[status]}`,
                    color: STATUS_VAR[status],
                    borderRadius: 'var(--radius-badge)',
                    padding: '2px var(--space-xs)',
                    ...roleStyle('mono'),
                  }}
                >
                  {status}
                </span>
              ))}
            </div>
            <div
              style={{
                borderLeft: '3px solid var(--color-status-info)',
                backgroundColor: 'var(--color-bg-canvas)',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--space-xs) var(--space-sm)',
                color: 'var(--color-text-secondary)',
              }}
            >
              All edge regions synced cleanly in <span style={roleStyle('mono')}>42ms</span>.
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            border: '1px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-card)',
            overflowX: 'auto',
          }}
        >
          <table className="w-full border-collapse text-left">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                {['Invoice', 'Customer', 'Amount', 'Status'].map((col) => (
                  <th
                    key={col}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      color: 'var(--color-text-muted)',
                      ...roleStyle('eyebrow'),
                    }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr
                  key={row.id}
                  style={{ borderTop: '1px solid var(--color-border-subtle)' }}
                >
                  <td style={{ padding: 'var(--space-xs) var(--space-sm)', ...roleStyle('mono') }}>
                    {row.id}
                  </td>
                  <td
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      color: 'var(--color-text-primary)',
                    }}
                  >
                    {row.customer}
                  </td>
                  <td style={{ padding: 'var(--space-xs) var(--space-sm)', ...roleStyle('mono') }}>
                    {row.amount}
                  </td>
                  <td style={{ padding: 'var(--space-xs) var(--space-sm)' }}>
                    <span
                      style={{
                        border: `1px solid ${STATUS_VAR[row.tone]}`,
                        color: STATUS_VAR[row.tone],
                        borderRadius: 'var(--radius-badge)',
                        padding: '2px var(--space-xs)',
                        ...roleStyle('mono'),
                      }}
                    >
                      {row.status}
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
