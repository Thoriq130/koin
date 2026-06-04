/**
 * DashboardPage Module
 * Main dashboard with KPI cards, cash flow chart, and recent transactions
 */
const DashboardPage = (function () {
  'use strict';

  function render() {
    const summary = FinData.getCurrentMonthSummary();
    const debtSummary = FinData.getDebtSummary();

    const kpis = [
      {
        label: 'Pemasukan Bulan Ini',
        value: FinData.formatRpShort(summary.income),
        icon: 'trending-up',
        color: 'rgba(34,197,94,0.15)',
        iconColor: '#22c55e',
        delay: 1
      },
      {
        label: 'Pengeluaran Bulan Ini',
        value: FinData.formatRpShort(summary.expense),
        icon: 'trending-down',
        color: 'rgba(239,68,68,0.15)',
        iconColor: '#ef4444',
        delay: 2
      },
      {
        label: 'Saldo / Laba Bulan Ini',
        value: FinData.formatRpShort(summary.profit),
        icon: 'wallet',
        color: 'rgba(59,130,246,0.15)',
        iconColor: '#3b82f6',
        delay: 3
      },
      {
        label: 'Piutang Belum Lunas',
        value: FinData.formatRpShort(debtSummary.totalReceivable),
        icon: 'users',
        color: 'rgba(249,115,22,0.15)',
        iconColor: '#f97316',
        delay: 4
      }
    ];

    // --- KPI Cards ---
    const kpiHTML = kpis.map(function (k) {
      return '' +
        '<div class="kpi-card anim-fade-in-up anim-delay-' + k.delay + '">' +
          '<div class="kpi-icon" style="background:' + k.color + ';color:' + k.iconColor + '">' +
            '<i data-lucide="' + k.icon + '"></i>' +
          '</div>' +
          '<div class="kpi-info">' +
            '<p class="kpi-label">' + k.label + '</p>' +
            '<p class="kpi-value">' + k.value + '</p>' +
          '</div>' +
        '</div>';
    }).join('');

    // --- Recent Transactions ---
    var transactions = FinData.getTransactions().slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    }).slice(0, 5);

    var txRowsHTML = '';
    if (transactions.length === 0) {
      txRowsHTML = '<tr><td colspan="3" style="text-align:center;padding:2rem;opacity:.5;">Belum ada transaksi</td></tr>';
    } else {
      txRowsHTML = transactions.map(function (tx) {
        var isIncome = tx.type === 'income';
        var amountColor = isIncome ? '#22c55e' : '#ef4444';
        var prefix = isIncome ? '+' : '-';
        return '' +
          '<tr>' +
            '<td>' + FinData.formatDateShort(tx.date) + '</td>' +
            '<td>' + tx.description + '</td>' +
            '<td style="color:' + amountColor + ';font-weight:600;text-align:right;">' +
              prefix + ' ' + FinData.formatRp(tx.amount) +
            '</td>' +
          '</tr>';
      }).join('');
    }

    // --- Full Page ---
    var html = '' +
      '<div class="page-header anim-fade-in-down">' +
        '<div class="page-title-section">' +
          '<h1 class="page-title">Dashboard</h1>' +
          '<p class="page-subtitle">Ringkasan keuangan usaha Anda</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn-primary" onclick="FinApp.openTransactionModal()">' +
            '<i data-lucide="plus-circle"></i> Catat Transaksi' +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="kpi-grid">' + kpiHTML + '</div>' +
      
      // -- PRIVE WIDGET --
      '<div class="card anim-fade-in-up anim-delay-5" style="margin-bottom:24px; border-left:4px solid var(--primary); background:linear-gradient(to right, rgba(99,102,241,0.03), transparent)">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px">' +
          '<div>' +
            '<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px">' +
              '<h3 style="font-size:1.1rem; color:var(--text-primary); margin:0"><i data-lucide="wallet" style="color:var(--primary); width:18px; height:18px; vertical-align:-3px"></i> Keamanan Kas & Prive</h3>' +
              '<span class="scan-badge-inovasi" style="background: linear-gradient(135deg, #10B981, #059669); font-size:0.6rem; margin:0">SMART PRIVE</span>' +
            '</div>' +
            '<p style="font-size:0.85rem; color:var(--text-secondary); margin:0; max-width:400px">Pisahkan uang usaha dan uang pribadi agar bisnis tetap sehat. Sistem akan memantau agar batas penarikan tetap aman.</p>' +
          '</div>' +
          '<div style="text-align:right">' +
            '<p style="font-size:0.75rem; color:var(--text-muted); margin:0 0 4px 0">Telah ditarik bulan ini</p>' +
            '<p style="font-size:1.2rem; font-weight:700; color:var(--danger); margin:0 0 8px 0; font-family:var(--font-display)">' + FinData.formatRp(summary.priveTotal) + '</p>' +
            '<button class="btn-primary" onclick="PriveMode.openPriveModal()" style="font-size:0.85rem; padding:8px 16px">' +
              '<i data-lucide="external-link" style="width:14px; height:14px"></i> Ambil Prive' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="dashboard-grid">' +
        // Chart card
        '<div class="card anim-fade-in-up anim-delay-3">' +
          '<div class="card-header">' +
            '<h3 class="card-title"><i data-lucide="bar-chart-3"></i> Grafik Arus Kas 6 Bulan</h3>' +
          '</div>' +
          '<div style="padding:1.25rem;">' +
            '<canvas id="chart-monthly"></canvas>' +
          '</div>' +
        '</div>' +

        // Recent transactions card
        '<div class="card anim-fade-in-up anim-delay-4">' +
          '<div class="card-header">' +
            '<h3 class="card-title"><i data-lucide="receipt"></i> Transaksi Terakhir</h3>' +
          '</div>' +
          '<div style="padding:0 1.25rem 1.25rem;">' +
            '<table class="data-table">' +
              '<thead>' +
                '<tr>' +
                  '<th>Tanggal</th>' +
                  '<th>Keterangan</th>' +
                  '<th style="text-align:right;">Jumlah</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + txRowsHTML + '</tbody>' +
            '</table>' +
            '<div style="text-align:center;margin-top:1rem;">' +
              '<a href="#" onclick="FinApp.navigateTo(\'transactions\');return false;" ' +
                'style="color:var(--primary);text-decoration:none;font-weight:500;font-size:.9rem;">' +
                'Lihat Semua Transaksi →' +
              '</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('page-container').innerHTML = html;
    lucide.createIcons();

    // Render chart after short delay so canvas is in DOM
    setTimeout(function () {
      FinCharts.renderMonthlyBar('chart-monthly');
    }, 100);
  }

  return { render: render };
})();
