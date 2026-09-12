import React, { useState } from "react";

/**
 * Modern, interactive SVG Line/Area Graph for Role Analytics Dashboards.
 * Supports Daily, Weekly, and Monthly period toggles, smooth Bézier curves,
 * dynamic gradient fill, and interactive hover/touch tooltips.
 */
export const RoleAnalyticsChart = ({
  title = "Performance Analytics",
  subtitle = "Interactive volume & trend metrics",
  period = "daily",
  onPeriodChange,
  labels = [],
  data = [],
  metricName = "Volume",
  metricUnit = "",
  theme = "purple", // "purple" | "emerald" | "blue" | "gold"
  loading = false,
  extraKpis = null,
}) => {
  const [hoverIndex, setHoverIndex] = useState(null);

  // Theme palettes
  const palettes = {
    purple: {
      primary: "#6c5ce7",
      secondary: "#a29bfe",
      bgGradientStart: "rgba(108, 92, 231, 0.35)",
      bgGradientEnd: "rgba(108, 92, 231, 0.0)",
      accent: "#fd79a8",
      pillBg: "#ede9fe",
      pillText: "#5b21b6",
    },
    emerald: {
      primary: "#10ac84",
      secondary: "#55efc4",
      bgGradientStart: "rgba(16, 172, 132, 0.35)",
      bgGradientEnd: "rgba(16, 172, 132, 0.0)",
      accent: "#00cec9",
      pillBg: "#d1fae5",
      pillText: "#065f46",
    },
    blue: {
      primary: "#0984e3",
      secondary: "#74b9ff",
      bgGradientStart: "rgba(9, 132, 227, 0.35)",
      bgGradientEnd: "rgba(9, 132, 227, 0.0)",
      accent: "#00cec9",
      pillBg: "#e0f2fe",
      pillText: "#0369a1",
    },
    gold: {
      primary: "#f39c12",
      secondary: "#f1c40f",
      bgGradientStart: "rgba(243, 156, 18, 0.35)",
      bgGradientEnd: "rgba(243, 156, 18, 0.0)",
      accent: "#e67e22",
      pillBg: "#fef3c7",
      pillText: "#92400e",
    },
  };

  const colors = palettes[theme] || palettes.purple;

  // Numerical calculations
  const values = data.length > 0 ? data.map((v) => Number(v) || 0) : [0, 0, 0, 0, 0, 0, 0];
  const maxVal = Math.max(...values, 10);
  const minVal = 0;
  const totalVal = values.reduce((acc, v) => acc + v, 0);
  const avgVal = values.length > 0 ? Math.round(totalVal / values.length) : 0;

  // Compute SVG dimensions
  const svgWidth = 320;
  const svgHeight = 140;
  const paddingX = 24;
  const paddingTop = 20;
  const paddingBottom = 26;
  const chartW = svgWidth - paddingX * 2;
  const chartH = svgHeight - paddingTop - paddingBottom;

  const points = values.map((val, idx) => {
    const x = paddingX + (idx / Math.max(values.length - 1, 1)) * chartW;
    const norm = (val - minVal) / (maxVal - minVal);
    const y = paddingTop + chartH - norm * chartH;
    return { x, y, val, label: labels[idx] || `Item ${idx + 1}` };
  });

  // Construct smooth cubic Bézier SVG path
  const buildSmoothPath = (pts) => {
    if (pts.length === 0) return "";
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(i + 2, pts.length - 1)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
  };

  const linePath = buildSmoothPath(points);
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartH} L ${points[0].x} ${paddingTop + chartH} Z`
    : "";

  const activePoint = hoverIndex !== null && points[hoverIndex] ? points[hoverIndex] : null;

  return (
    <div
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "16px",
        boxShadow: "0 4px 14px rgba(0,0,0,0.06)",
        border: "1px solid #f1f2f6",
      }}
    >
      {/* Header & Controls */}
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div>
          <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>
            {title}
          </h6>
          <span style={{ fontSize: "8.5px", color: "#747d8c" }}>{subtitle}</span>
        </div>

        {/* Period Selector Tabs */}
        <div
          style={{
            display: "inline-flex",
            backgroundColor: "#f1f2f6",
            borderRadius: "8px",
            padding: "2px",
          }}
        >
          {["daily", "weekly", "monthly"].map((p) => {
            const active = period === p;
            return (
              <button
                key={p}
                onClick={() => onPeriodChange && onPeriodChange(p)}
                type="button"
                style={{
                  border: "none",
                  backgroundColor: active ? colors.primary : "transparent",
                  color: active ? "#ffffff" : "#57606f",
                  fontSize: "8.5px",
                  fontWeight: active ? "800" : "600",
                  padding: "3px 8px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  textTransform: "capitalize",
                }}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Overview Pill */}
      <div className="d-flex justify-content-between align-items-center mb-2 px-1">
        <div>
          <span style={{ fontSize: "7.5px", color: "#a4b0be", textTransform: "uppercase", fontWeight: "700" }}>
            Total {metricName}
          </span>
          <div style={{ fontSize: "16px", fontWeight: "900", color: "#2f3542", lineHeight: 1.1 }}>
            {metricUnit}
            {totalVal.toLocaleString()}
          </div>
        </div>
        <div className="text-end">
          <span
            style={{
              fontSize: "8px",
              fontWeight: "800",
              padding: "2px 7px",
              borderRadius: "10px",
              backgroundColor: colors.pillBg,
              color: colors.pillText,
              display: "inline-block",
            }}
          >
            Avg: {metricUnit}{avgVal.toLocaleString()}/{period === "daily" ? "day" : period === "weekly" ? "wk" : "mo"}
          </span>
        </div>
      </div>

      {/* SVG Interactive Chart Canvas */}
      <div style={{ position: "relative", width: "100%", overflow: "hidden" }}>
        {loading && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(255,255,255,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
              fontSize: "10px",
              color: colors.primary,
              fontWeight: "700",
            }}
          >
            <i className="fas fa-spinner fa-spin me-1"></i> Updating live data...
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: "100%", height: "auto", display: "block" }}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id={`chartGrad-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.bgGradientStart} />
              <stop offset="100%" stopColor={colors.bgGradientEnd} />
            </linearGradient>
            <filter id={`glow-${theme}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={colors.primary} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio, idx) => {
            const y = paddingTop + chartH * ratio;
            return (
              <line
                key={idx}
                x1={paddingX}
                y1={y}
                x2={svgWidth - paddingX}
                y2={y}
                stroke="#f1f2f6"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            );
          })}

          {/* Area under curve */}
          {areaPath && <path d={areaPath} fill={`url(#chartGrad-${theme})`} />}

          {/* Stroke line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={colors.primary}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter={`url(#glow-${theme})`}
            />
          )}

          {/* Hover highlight vertical bar */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={paddingTop}
              x2={activePoint.x}
              y2={paddingTop + chartH}
              stroke={colors.primary}
              strokeWidth="1.2"
              strokeDasharray="2 2"
              opacity="0.8"
            />
          )}

          {/* Data points & hit-boxes */}
          {points.map((pt, idx) => {
            const isHovered = hoverIndex === idx;
            return (
              <g key={idx}>
                {/* Visible dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 3.5}
                  fill="#ffffff"
                  stroke={colors.primary}
                  strokeWidth={isHovered ? 2.5 : 2}
                  style={{ transition: "all 0.15s ease", cursor: "pointer" }}
                />
                {/* Invisible hit-box for easy touch / hover */}
                <rect
                  x={pt.x - 16}
                  y={paddingTop}
                  width="32"
                  height={chartH + paddingBottom}
                  fill="transparent"
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHoverIndex(idx)}
                  onTouchStart={() => setHoverIndex(idx)}
                />
              </g>
            );
          })}

          {/* X Axis Labels */}
          {points.map((pt, idx) => (
            <text
              key={idx}
              x={pt.x}
              y={svgHeight - 8}
              textAnchor="middle"
              fontSize="7.5"
              fontWeight={hoverIndex === idx ? "800" : "600"}
              fill={hoverIndex === idx ? colors.primary : "#95a5a6"}
            >
              {pt.label}
            </text>
          ))}
        </svg>

        {/* Floating Tooltip */}
        {activePoint && (
          <div
            style={{
              position: "absolute",
              top: Math.max(4, activePoint.y * (svgHeight / 140) - 34),
              left: Math.min(Math.max(activePoint.x * (svgWidth / 320) - 45, 10), 220),
              backgroundColor: "#2d3436",
              color: "#ffffff",
              padding: "4px 8px",
              borderRadius: "6px",
              fontSize: "8.5px",
              fontWeight: "700",
              pointerEvents: "none",
              boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              zIndex: 10,
              whiteSpace: "nowrap",
            }}
          >
            <div style={{ fontSize: "7px", color: "#dfe6e9" }}>{activePoint.label}</div>
            <span style={{ color: colors.secondary }}>
              {metricName}: {metricUnit}
              {activePoint.val.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Extra KPI footer if provided */}
      {extraKpis && (
        <div style={{ marginTop: "12px", paddingTop: "10px", borderTop: "1px solid #f1f2f6" }}>
          {extraKpis}
        </div>
      )}
    </div>
  );
};

export default RoleAnalyticsChart;
