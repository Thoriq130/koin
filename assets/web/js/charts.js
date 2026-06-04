/* ============================================================
   FinSmart UMKM — Charts Module (Simplified)
   Only 2 charts: Monthly Bar + Expense Donut
   ============================================================ */

const FinCharts = (() => {
  'use strict';

  const chartInstances = {};

  function destroyChart(id) {
    if (chartInstances[id]) {
      chartInstances[id].destroy();
      delete chartInstances[id];
    }
  }

  // ---- Bar Chart: Pemasukan vs Pengeluaran (6 bulan) ----
  function renderMonthlyBar(canvasId) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const data = FinData.getMonthlyData(6);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';
    const gridColor = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(0,0,0,0.06)';

    chartInstances[canvasId] = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.map(d => d.label),
        datasets: [
          {
            label: 'Pemasukan',
            data: data.map(d => d.income),
            backgroundColor: 'rgba(16, 185, 129, 0.8)',
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Pengeluaran',
            data: data.map(d => d.expense),
            backgroundColor: 'rgba(239, 68, 68, 0.8)',
            borderRadius: 6,
            borderSkipped: false,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: textColor, usePointStyle: true, pointStyle: 'circle', padding: 16, font: { size: 12 } }
          },
          tooltip: {
            backgroundColor: isDark ? '#1E293B' : '#fff',
            titleColor: isDark ? '#F1F5F9' : '#0F172A',
            bodyColor: isDark ? '#CBD5E1' : '#475569',
            borderColor: isDark ? '#334155' : '#E2E8F0',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${FinData.formatRp(ctx.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            ticks: { color: textColor, font: { size: 11 } },
            grid: { display: false },
          },
          y: {
            ticks: {
              color: textColor, font: { size: 11 },
              callback: (v) => FinData.formatRpShort(v)
            },
            grid: { color: gridColor },
            border: { display: false },
          }
        }
      }
    });
  }

  // ---- Donut Chart: Expense by Category ----
  function renderExpenseDonut(canvasId, period) {
    destroyChart(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const report = FinData.getReportData(period || 'monthly');
    const cats = FinData.getAllCategories();
    const data = Object.entries(report.expByCat).sort((a, b) => b[1] - a[1]);

    if (data.length === 0) {
      const ctx = canvas.getContext('2d');
      ctx.font = '14px Inter, sans-serif';
      ctx.fillStyle = '#94A3B8';
      ctx.textAlign = 'center';
      ctx.fillText('Belum ada data pengeluaran', canvas.width / 2, canvas.height / 2);
      return;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94A3B8' : '#64748B';

    chartInstances[canvasId] = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: data.map(([k]) => cats[k]?.label || k),
        datasets: [{
          data: data.map(([, v]) => v),
          backgroundColor: data.map(([k]) => cats[k]?.color || '#94A3B8'),
          borderWidth: 2,
          borderColor: isDark ? '#0F172A' : '#FFFFFF',
          hoverBorderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, usePointStyle: true, pointStyle: 'circle', padding: 14, font: { size: 11 } }
          },
          tooltip: {
            backgroundColor: isDark ? '#1E293B' : '#fff',
            titleColor: isDark ? '#F1F5F9' : '#0F172A',
            bodyColor: isDark ? '#CBD5E1' : '#475569',
            borderColor: isDark ? '#334155' : '#E2E8F0',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.label}: ${FinData.formatRp(ctx.parsed)}`
            }
          }
        }
      }
    });
  }

  return { renderMonthlyBar, renderExpenseDonut };
})();
