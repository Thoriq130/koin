/**
 * TransactionsPage Module
 * Full transaction history with filtering, display, and delete
 */
const TransactionsPage = (function () {
  'use strict';

  var currentFilter = 'all';

  function getFilteredTransactions() {
    var all = FinData.getTransactions().slice().sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    if (currentFilter === 'income') {
      return all.filter(function (tx) { return tx.type === 'income'; });
    }
    if (currentFilter === 'expense') {
      return all.filter(function (tx) { return tx.type === 'expense'; });
    }
    return all;
  }

  function buildTableHTML(transactions) {
    var rows = '';

    if (transactions.length === 0) {
      rows = '<tr><td colspan="6" style="text-align:center;padding:2.5rem;opacity:.5;">' +
        '<i data-lucide="inbox" style="width:32px;height:32px;margin-bottom:.5rem;display:block;margin-inline:auto;"></i>' +
        'Tidak ada transaksi ditemukan</td></tr>';
    } else {
      rows = transactions.map(function (tx) {
        var isIncome = tx.type === 'income';
        var amountColor = isIncome ? '#22c55e' : '#ef4444';
        var prefix = isIncome ? '+' : '-';
        var catInfo = FinData.getCategoryInfo(tx.category);
        var catLabel = catInfo ? catInfo.label : tx.category || '-';

        return '' +
          '<tr>' +
            '<td>' + FinData.formatDate(tx.date) + '</td>' +
            '<td>' + tx.description + '</td>' +
            '<td><span class="badge">' + catLabel + '</span></td>' +
            '<td>' + (tx.method || '-') + '</td>' +
            '<td style="color:' + amountColor + ';font-weight:600;text-align:right;white-space:nowrap;">' +
              prefix + ' ' + FinData.formatRp(tx.amount) +
            '</td>' +
            '<td style="text-align:center;">' +
              '<button class="btn-icon" onclick="TransactionsPage.deleteTx(\'' + tx.id + '\')" ' +
                'title="Hapus transaksi">' +
                '<i data-lucide="trash-2"></i>' +
              '</button>' +
            '</td>' +
          '</tr>';
      }).join('');
    }

    return '' +
      '<table class="data-table">' +
        '<thead>' +
          '<tr>' +
            '<th>Tanggal</th>' +
            '<th>Keterangan</th>' +
            '<th>Kategori</th>' +
            '<th>Metode</th>' +
            '<th style="text-align:right;">Jumlah</th>' +
            '<th style="text-align:center;">Aksi</th>' +
          '</tr>' +
        '</thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>';
  }

  function buildFilterTabs() {
    var tabs = [
      { key: 'all', label: 'Semua' },
      { key: 'income', label: 'Pemasukan' },
      { key: 'expense', label: 'Pengeluaran' }
    ];

    return '<div class="filter-tabs">' +
      tabs.map(function (tab) {
        var active = tab.key === currentFilter ? ' active' : '';
        return '<button class="filter-tab' + active + '" ' +
          'onclick="TransactionsPage.filterBy(\'' + tab.key + '\')">' +
          tab.label + '</button>';
      }).join('') +
    '</div>';
  }

  function render() {
    currentFilter = 'all';
    var transactions = getFilteredTransactions();

    var html = '' +
      '<div class="page-header anim-fade-in-down">' +
        '<div class="page-title-section">' +
          '<h1 class="page-title">Riwayat Transaksi</h1>' +
          '<p class="page-subtitle">Catatan pemasukan dan pengeluaran usaha</p>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button class="btn-primary" onclick="FinApp.openTransactionModal()">' +
            '<i data-lucide="plus"></i> Tambah Transaksi' +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="card anim-fade-in-up anim-delay-1">' +
        '<div class="card-header" style="flex-wrap:wrap;gap:.75rem;">' +
          '<h3 class="card-title"><i data-lucide="list"></i> Daftar Transaksi</h3>' +
          buildFilterTabs() +
        '</div>' +
        '<div id="tx-table-wrapper" style="padding:0 1.25rem 1.25rem;">' +
          buildTableHTML(transactions) +
        '</div>' +
      '</div>';

    document.getElementById('page-container').innerHTML = html;
    lucide.createIcons();
  }

  function filterBy(type) {
    currentFilter = type;
    var transactions = getFilteredTransactions();

    // Re-render filter tabs (to update active state) and table
    var cardHeader = document.querySelector('.card-header');
    if (cardHeader) {
      var existingTabs = cardHeader.querySelector('.filter-tabs');
      if (existingTabs) {
        existingTabs.outerHTML = buildFilterTabs();
      }
    }

    var wrapper = document.getElementById('tx-table-wrapper');
    if (wrapper) {
      wrapper.innerHTML = buildTableHTML(transactions);
    }

    lucide.createIcons();
  }

  function deleteTx(id) {
    if (!confirm('Yakin ingin menghapus transaksi ini?')) return;

    FinData.deleteTransaction(id);
    FinApp.showToast('success', 'Berhasil', 'Transaksi telah dihapus');
    render();
  }

  return {
    render: render,
    filterBy: filterBy,
    deleteTx: deleteTx
  };
})();
