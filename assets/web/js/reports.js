/* ============================================================
   FinSmart UMKM — Reports Module (Simplified)
   Laporan Keuangan Sederhana untuk UMKM
   ============================================================ */

const ReportsPage = (() => {
  'use strict';

  let currentPeriod = 'monthly';

  const PERIOD_LABELS = {
    monthly: 'Bulan Ini (Juni 2025)',
    last_month: 'Bulan Lalu (Mei 2025)',
    '3months': '3 Bulan Terakhir (Apr — Jun 2025)',
  };

  function render() {
    const html = `
      <div class="page-header anim-fade-in-down">
        <div class="page-title-section">
          <h1 class="page-title">Laporan Keuangan</h1>
          <p class="page-subtitle">Ringkasan pemasukan dan pengeluaran usaha</p>
        </div>
        <div class="page-actions">
          <button class="btn-secondary" onclick="window.print()">
            <i data-lucide="printer"></i> Cetak Laporan
          </button>
        </div>
      </div>

      <!-- Period Filter -->
      <div class="period-tabs anim-fade-in-up anim-delay-1" id="report-period-tabs" style="margin-bottom:20px">
        <button class="period-tab ${currentPeriod === 'monthly' ? 'active' : ''}" onclick="ReportsPage.switchPeriod('monthly', this)">
          Bulan Ini
        </button>
        <button class="period-tab ${currentPeriod === 'last_month' ? 'active' : ''}" onclick="ReportsPage.switchPeriod('last_month', this)">
          Bulan Lalu
        </button>
        <button class="period-tab ${currentPeriod === '3months' ? 'active' : ''}" onclick="ReportsPage.switchPeriod('3months', this)">
          3 Bulan Terakhir
        </button>
      </div>

      <!-- Report Content -->
      <div id="report-content" class="anim-fade-in-up anim-delay-2">
        ${renderReportCard()}
      </div>

      <!-- Expense Donut Chart -->
      <div class="card anim-fade-in-up anim-delay-3" style="margin-top:20px">
        <div class="card-header">
          <p class="card-title"><i data-lucide="pie-chart"></i> Komposisi Pengeluaran</p>
        </div>
        <div class="chart-container" style="height:280px">
          <canvas id="chart-expense-donut"></canvas>
        </div>
      </div>
    `;

    document.getElementById('page-container').innerHTML = html;
    lucide.createIcons();
    setTimeout(() => {
      try { FinCharts.renderExpenseDonut('chart-expense-donut', currentPeriod); } catch (e) {
        // Fallback if renderExpenseDonut doesn't accept period
        try { FinCharts.renderExpenseDonut('chart-expense-donut'); } catch (e2) { console.warn('Chart render skipped:', e2); }
      }
    }, 100);
  }

  function renderReportCard() {
    const stmt = FinData.getReportData(currentPeriod);
    const cats = FinData.getAllCategories();
    const periodLabel = PERIOD_LABELS[currentPeriod] || 'Bulan Ini';

    // Income rows
    const incomeRows = Object.entries(stmt.incByCat)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `
        <div class="report-row">
          <span class="report-label">${cats[k]?.label || k}</span>
          <span class="report-value amount-positive">${FinData.formatRp(v)}</span>
        </div>
      `).join('');

    // Expense rows
    const expenseRows = Object.entries(stmt.expByCat)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `
        <div class="report-row">
          <span class="report-label">${cats[k]?.label || k}</span>
          <span class="report-value amount-negative">(${FinData.formatRp(v)})</span>
        </div>
      `).join('');

    return `
      <div class="card" id="printable-report">
        <!-- Report Header -->
        <div style="text-align:center; margin-bottom:24px; padding-bottom:24px; border-bottom:1px solid var(--border-base)">
          <p style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:2px">Warung Makan Bu Sari</p>
          <h2 style="font-family:var(--font-display); font-size:1.4rem; font-weight:800; margin:4px 0">
            LAPORAN KEUANGAN
          </h2>
          <p style="font-size:0.875rem; color:var(--text-secondary)">Periode: ${periodLabel}</p>
        </div>

        <!-- PENDAPATAN -->
        <div class="report-section">
          <div class="report-section-title">
            <i data-lucide="trending-up" style="width:16px;height:16px;color:var(--success)"></i>
            PENDAPATAN
          </div>
          ${incomeRows || '<div class="report-row"><span class="report-label" style="color:var(--text-muted)">Belum ada data pendapatan</span><span>-</span></div>'}
          <div class="report-row total">
            <span style="font-weight:700">Total Pendapatan</span>
            <span class="amount-positive" style="font-weight:800">${FinData.formatRp(stmt.totalInc)}</span>
          </div>
        </div>

        <!-- PENGELUARAN -->
        <div class="report-section">
          <div class="report-section-title">
            <i data-lucide="trending-down" style="width:16px;height:16px;color:var(--danger)"></i>
            PENGELUARAN
          </div>
          ${expenseRows || '<div class="report-row"><span class="report-label" style="color:var(--text-muted)">Belum ada data pengeluaran</span><span>-</span></div>'}
          <div class="report-row total">
            <span style="font-weight:700">Total Pengeluaran</span>
            <span class="amount-negative" style="font-weight:800">(${FinData.formatRp(stmt.totalExp)})</span>
          </div>
        </div>

        <hr class="divider" />

        <!-- LABA / RUGI BERSIH -->
        <div class="report-row grand-total" style="padding:16px 0; border-bottom:1px dashed var(--border-base)">
          <span style="font-size:1rem; font-weight:800">LABA / RUGI BERSIH OPERASIONAL</span>
          <span style="font-size:1.3rem; font-weight:900" class="${stmt.profit >= 0 ? 'amount-positive' : 'amount-negative'}">
            ${stmt.profit >= 0 ? '' : '- '}${FinData.formatRp(Math.abs(stmt.profit))}
          </span>
        </div>

        <!-- PRIVE (PENARIKAN PRIBADI) -->
        <div class="report-section" style="margin-top:16px; background:rgba(99,102,241,0.03); padding:12px; border-radius:8px">
          <div class="report-section-title" style="color:var(--text-secondary)">
            <i data-lucide="wallet" style="width:16px;height:16px;color:var(--primary)"></i>
            PENARIKAN PRIBADI (PRIVE)
          </div>
          <div class="report-row" style="margin-bottom:8px">
            <span class="report-label">Dana Ditarik Bulan Ini</span>
            <span class="amount-negative">(${FinData.formatRp(stmt.totalPrive || 0)})</span>
          </div>
          <div class="report-row total" style="padding-top:8px; border-top:1px solid rgba(0,0,0,0.05)">
            <span style="font-weight:700; color:var(--text-primary)">SISA LABA DITAHAN (KAS USAHA)</span>
            <span style="font-weight:800; font-size:1.1rem; color:var(--text-primary)">
              ${FinData.formatRp(Math.max(0, stmt.profit - (stmt.totalPrive || 0)))}
            </span>
          </div>
        </div>

        <!-- Quick Stats -->
        <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; margin-top:16px">
          <div style="text-align:center; padding:14px; background:var(--bg-elevated); border-radius:var(--radius-md)">
            <div style="font-size:1.1rem; font-weight:800; color:${stmt.totalInc > 0 && stmt.profit / stmt.totalInc >= 0.15 ? 'var(--success)' : 'var(--warning)'}">
              ${stmt.totalInc > 0 ? ((stmt.profit / stmt.totalInc) * 100).toFixed(1) : 0}%
            </div>
            <div style="font-size:0.72rem; color:var(--text-secondary)">Margin Laba</div>
          </div>
          <div style="text-align:center; padding:14px; background:var(--bg-elevated); border-radius:var(--radius-md)">
            <div style="font-size:1.1rem; font-weight:800; color:var(--accent)">${stmt.txCount}</div>
            <div style="font-size:0.72rem; color:var(--text-secondary)">Total Transaksi</div>
          </div>
          <div style="text-align:center; padding:14px; background:var(--bg-elevated); border-radius:var(--radius-md)">
            <div style="font-size:1.1rem; font-weight:800; color:var(--text-primary)">
              ${stmt.txCount > 0 ? FinData.formatRpShort(Math.round((stmt.totalInc + stmt.totalExp) / stmt.txCount)) : 'Rp 0'}
            </div>
            <div style="font-size:0.72rem; color:var(--text-secondary)">Rata-rata/Transaksi</div>
          </div>
        </div>
      </div>
    `;
  }

  function switchPeriod(period, btn) {
    currentPeriod = period;
    if (btn) {
      document.querySelectorAll('#report-period-tabs .period-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    }
    // Update report content
    const content = document.getElementById('report-content');
    if (content) {
      content.innerHTML = renderReportCard();
      lucide.createIcons();
    }
    // Re-render chart
    setTimeout(() => {
      try { FinCharts.renderExpenseDonut('chart-expense-donut', currentPeriod); } catch (e) {
        try { FinCharts.renderExpenseDonut('chart-expense-donut'); } catch (e2) { console.warn('Chart render skipped:', e2); }
      }
    }, 100);
  }

  return { render, switchPeriod };
})();
