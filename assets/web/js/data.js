/* ============================================================
   FinSmart UMKM — Data Module (Simplified)
   Manages transactions, debts, localStorage, and utilities
   ============================================================ */

const FinData = (() => {
  'use strict';

  // ---- Category Config (sederhana, tanpa emoji berlebihan) ----
  const CATEGORIES = {
    sales:         { label: 'Penjualan',         type: 'income',  color: '#10B981' },
    service:       { label: 'Jasa / Servis',     type: 'income',  color: '#0EA5E9' },
    other_income:  { label: 'Pendapatan Lainnya', type: 'income',  color: '#8B5CF6' },
    food_cost:     { label: 'Bahan Baku',        type: 'expense', color: '#EF4444' },
    salary:        { label: 'Gaji Karyawan',     type: 'expense', color: '#F59E0B' },
    rent:          { label: 'Sewa Tempat',       type: 'expense', color: '#6366F1' },
    utilities:     { label: 'Listrik & Air',     type: 'expense', color: '#EC4899' },
    marketing:     { label: 'Marketing',         type: 'expense', color: '#14B8A6' },
    equipment:     { label: 'Peralatan',         type: 'expense', color: '#F97316' },
    other_expense: { label: 'Pengeluaran Lainnya', type: 'expense', color: '#94A3B8' },
    prive:         { label: 'Tarik Tunai Pribadi', type: 'expense', color: '#64748B', isPrive: true },
  };

  // ---- Generate IDs ----
  const genId = () => 'TX' + Date.now() + Math.floor(Math.random() * 1000);
  const genDebtId = () => 'DB' + Date.now() + Math.floor(Math.random() * 1000);

  // ---- Sample Transactions (6 bulan) ----
  const SAMPLE_TRANSACTIONS = [
    // JANUARI 2025
    { id:'TX001', date:'2025-01-02', description:'Penjualan Nasi Goreng & Mie Goreng', amount:1850000, type:'income', category:'sales', payment:'cash' },
    { id:'TX002', date:'2025-01-03', description:'Belanja Bahan Baku Minggu 1', amount:620000, type:'expense', category:'food_cost', payment:'transfer' },
    { id:'TX003', date:'2025-01-05', description:'Penjualan Paket Sarapan', amount:980000, type:'income', category:'sales', payment:'qris' },
    { id:'TX004', date:'2025-01-07', description:'Bayar Listrik & Air Januari', amount:325000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX005', date:'2025-01-08', description:'Penjualan Catering Acara RT', amount:2400000, type:'income', category:'service', payment:'transfer' },
    { id:'TX006', date:'2025-01-10', description:'Gaji 2 Karyawan Minggu 1', amount:900000, type:'expense', category:'salary', payment:'transfer' },
    { id:'TX007', date:'2025-01-15', description:'Sewa Tempat Bulanan Januari', amount:2000000, type:'expense', category:'rent', payment:'transfer' },
    { id:'TX008', date:'2025-01-20', description:'Penjualan Harian Minggu 3', amount:1740000, type:'income', category:'sales', payment:'cash' },
    { id:'TX009', date:'2025-01-25', description:'Penjualan Harian Minggu 4', amount:1890000, type:'income', category:'sales', payment:'cash' },
    { id:'TX010', date:'2025-01-31', description:'Gaji Karyawan Akhir Bulan', amount:900000, type:'expense', category:'salary', payment:'transfer' },

    // FEBRUARI 2025
    { id:'TX011', date:'2025-02-01', description:'Penjualan Awal Februari', amount:1420000, type:'income', category:'sales', payment:'cash' },
    { id:'TX012', date:'2025-02-06', description:'Penjualan Paket Valentine Spesial', amount:3200000, type:'income', category:'service', payment:'transfer' },
    { id:'TX013', date:'2025-02-07', description:'Bayar Listrik & Air Februari', amount:310000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX014', date:'2025-02-12', description:'Gaji Karyawan Pertengahan', amount:900000, type:'expense', category:'salary', payment:'transfer' },
    { id:'TX015', date:'2025-02-15', description:'Sewa Tempat Bulanan Februari', amount:2000000, type:'expense', category:'rent', payment:'transfer' },
    { id:'TX016', date:'2025-02-20', description:'Belanja Bahan Baku', amount:670000, type:'expense', category:'food_cost', payment:'cash' },
    { id:'TX017', date:'2025-02-24', description:'Penjualan Harian W4', amount:1720000, type:'income', category:'sales', payment:'cash' },
    { id:'TX018', date:'2025-02-28', description:'Gaji Karyawan Akhir Bulan', amount:900000, type:'expense', category:'salary', payment:'transfer' },

    // MARET 2025
    { id:'TX019', date:'2025-03-02', description:'Penjualan Awal Maret', amount:1380000, type:'income', category:'sales', payment:'cash' },
    { id:'TX020', date:'2025-03-07', description:'Bayar Listrik & Air Maret', amount:335000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX021', date:'2025-03-08', description:'Penjualan Hari Wanita Spesial', amount:2100000, type:'income', category:'service', payment:'qris' },
    { id:'TX022', date:'2025-03-14', description:'Biaya Cetak Banner Promosi', amount:200000, type:'expense', category:'marketing', payment:'cash' },
    { id:'TX023', date:'2025-03-15', description:'Sewa Tempat Bulanan Maret', amount:2000000, type:'expense', category:'rent', payment:'transfer' },
    { id:'TX024', date:'2025-03-22', description:'Penjualan Paket Ramadan (Awal)', amount:3500000, type:'income', category:'service', payment:'transfer' },
    { id:'TX025', date:'2025-03-28', description:'Penjualan Sahur & Buka Puasa', amount:2850000, type:'income', category:'sales', payment:'qris' },
    { id:'TX026', date:'2025-03-31', description:'Gaji + Tunjangan Ramadan', amount:1200000, type:'expense', category:'salary', payment:'transfer' },

    // APRIL 2025
    { id:'TX027', date:'2025-04-01', description:'Penjualan Sahur W1 April', amount:2200000, type:'income', category:'sales', payment:'cash' },
    { id:'TX028', date:'2025-04-05', description:'Penjualan Paket Buka Puasa Keluarga', amount:4200000, type:'income', category:'service', payment:'transfer' },
    { id:'TX029', date:'2025-04-07', description:'Bayar Listrik & Air April', amount:380000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX030', date:'2025-04-10', description:'Sewa Tempat April', amount:2000000, type:'expense', category:'rent', payment:'transfer' },
    { id:'TX031', date:'2025-04-13', description:'Gaji + THR Karyawan', amount:2500000, type:'expense', category:'salary', payment:'transfer' },
    { id:'TX032', date:'2025-04-15', description:'Penjualan Hampers Lebaran', amount:5800000, type:'income', category:'service', payment:'transfer' },
    { id:'TX033', date:'2025-04-20', description:'Penjualan Setelah Lebaran', amount:1600000, type:'income', category:'sales', payment:'cash' },
    { id:'TX034', date:'2025-04-30', description:'Penjualan Akhir April', amount:1200000, type:'income', category:'sales', payment:'qris' },

    // MEI 2025
    { id:'TX035', date:'2025-05-02', description:'Penjualan Awal Mei', amount:1350000, type:'income', category:'sales', payment:'cash' },
    { id:'TX036', date:'2025-05-07', description:'Bayar Listrik & Air Mei', amount:320000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX037', date:'2025-05-08', description:'Penjualan Catering Hari Ibu', amount:2500000, type:'income', category:'service', payment:'qris' },
    { id:'TX038', date:'2025-05-10', description:'Sewa Tempat Bulanan Mei', amount:2000000, type:'expense', category:'rent', payment:'transfer' },
    { id:'TX039', date:'2025-05-12', description:'Gaji Karyawan Mei', amount:900000, type:'expense', category:'salary', payment:'transfer' },
    { id:'TX040', date:'2025-05-16', description:'Biaya Iklan GoFood & GrabFood', amount:350000, type:'expense', category:'marketing', payment:'transfer' },
    { id:'TX041', date:'2025-05-18', description:'Penjualan via GoFood & GrabFood', amount:2100000, type:'income', category:'sales', payment:'transfer' },
    { id:'TX042', date:'2025-05-26', description:'Penjualan Catering Pernikahan', amount:8500000, type:'income', category:'service', payment:'transfer' },
    { id:'TX043', date:'2025-05-27', description:'Belanja Bahan Baku Catering', amount:2800000, type:'expense', category:'food_cost', payment:'cash' },
    { id:'TX044', date:'2025-05-30', description:'Penjualan Akhir Mei', amount:1180000, type:'income', category:'sales', payment:'qris' },

    // JUNI 2025 (bulan ini — data parsial)
    { id:'TX045', date:'2025-06-01', description:'Penjualan Awal Juni', amount:1290000, type:'income', category:'sales', payment:'cash' },
    { id:'TX046', date:'2025-06-02', description:'Belanja Bahan Baku Juni W1', amount:560000, type:'expense', category:'food_cost', payment:'cash' },
    { id:'TX047', date:'2025-06-03', description:'Bayar Listrik & Air Juni', amount:315000, type:'expense', category:'utilities', payment:'transfer' },
    { id:'TX048', date:'2025-06-03', description:'Penjualan Siang Ini', amount:750000, type:'income', category:'sales', payment:'qris' },
  ];

  // ---- Sample Debts / Piutang ----
  const SAMPLE_DEBTS = [
    { id:'DB001', name:'Pak Budi (RT 05)', amount:500000, type:'receivable', date:'2025-05-20', dueDate:'2025-06-20', note:'Catering acara 17-an', paid:false },
    { id:'DB002', name:'Ibu Ani', amount:150000, type:'receivable', date:'2025-06-01', dueDate:'2025-06-15', note:'Nasi box 10 porsi', paid:false },
    { id:'DB003', name:'Supplier Beras Jaya', amount:800000, type:'payable', date:'2025-06-02', dueDate:'2025-06-10', note:'Beras 50kg + minyak', paid:false },
    { id:'DB004', name:'Warung Sayur Pak Joko', amount:200000, type:'payable', date:'2025-05-28', dueDate:'2025-06-05', note:'Sayuran minggu lalu', paid:true },
    { id:'DB005', name:'Bu Dewi (Kantor)', amount:1200000, type:'receivable', date:'2025-05-15', dueDate:'2025-06-15', note:'Catering makan siang kantor', paid:false },
  ];

  // ---- Storage Keys ----
  const STORAGE_KEY = 'finsmart_transactions';
  const DEBT_STORAGE_KEY = 'finsmart_debts';
  const THEME_KEY = 'finsmart_theme';

  // ==========================================
  //  TRANSACTION CRUD
  // ==========================================
  function getTransactions() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { return JSON.parse(stored); } catch { }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_TRANSACTIONS));
    return [...SAMPLE_TRANSACTIONS];
  }

  function saveTransactions(txs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
  }

  function addTransaction(tx) {
    const txs = getTransactions();
    const newTx = { ...tx, id: genId() };
    txs.push(newTx);
    saveTransactions(txs);
    return newTx;
  }

  function deleteTransaction(id) {
    const txs = getTransactions().filter(t => t.id !== id);
    saveTransactions(txs);
  }

  // ==========================================
  //  DEBT / PIUTANG CRUD
  // ==========================================
  function getDebts() {
    const stored = localStorage.getItem(DEBT_STORAGE_KEY);
    if (stored) {
      try { return JSON.parse(stored); } catch { }
    }
    localStorage.setItem(DEBT_STORAGE_KEY, JSON.stringify(SAMPLE_DEBTS));
    return [...SAMPLE_DEBTS];
  }

  function saveDebts(debts) {
    localStorage.setItem(DEBT_STORAGE_KEY, JSON.stringify(debts));
  }

  function addDebt(debt) {
    const debts = getDebts();
    const newDebt = { ...debt, id: genDebtId(), paid: false };
    debts.push(newDebt);
    saveDebts(debts);
    return newDebt;
  }

  function toggleDebtPaid(id) {
    const debts = getDebts();
    const debt = debts.find(d => d.id === id);
    if (debt) {
      debt.paid = !debt.paid;
      saveDebts(debts);
    }
    return debt;
  }

  function deleteDebt(id) {
    const debts = getDebts().filter(d => d.id !== id);
    saveDebts(debts);
  }

  // ==========================================
  //  AGGREGATION HELPERS
  // ==========================================
  function getByMonth(txs, year, month) {
    return txs.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
  }

  function sumByType(txs, type) {
    return txs.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
  }

  function groupByCategory(txs, type) {
    const groups = {};
    txs.filter(t => t.type === type).forEach(t => {
      groups[t.category] = (groups[t.category] || 0) + t.amount;
    });
    return groups;
  }

  // ---- Monthly Data for Charts (last N months) ----
  function getMonthlyData(n = 6) {
    const txs = getTransactions();
    const result = [];
    const now = new Date('2025-06-03');
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const y = d.getFullYear(), m = d.getMonth() + 1;
      const monthTxs = getByMonth(txs, y, m);
      result.push({
        label: d.toLocaleString('id-ID', { month: 'short', year: '2-digit' }),
        income: sumByType(monthTxs, 'income'),
        expense: sumByType(monthTxs, 'expense'),
        profit: sumByType(monthTxs, 'income') - sumByType(monthTxs, 'expense'),
        month: m, year: y,
      });
    }
    return result;
  }

  // ---- Current Month Summary ----
  function getCurrentMonthSummary() {
    const txs = getTransactions();
    const now = new Date('2025-06-03');
    const monthTxs = getByMonth(txs, now.getFullYear(), now.getMonth() + 1);
    
    const income = sumByType(monthTxs, 'income');
    // Separate prive from normal expenses
    const regularExpense = monthTxs.filter(t => t.type === 'expense' && t.category !== 'prive').reduce((s, t) => s + t.amount, 0);
    const priveTotal = monthTxs.filter(t => t.category === 'prive').reduce((s, t) => s + t.amount, 0);
    
    // Profit is income - regular expenses (prive is drawn from profit)
    const profit = income - regularExpense;
    
    return {
      income, 
      expense: regularExpense,
      priveTotal,
      profit,
      txCount: monthTxs.length,
      expenseByCategory: groupByCategory(monthTxs.filter(t => t.category !== 'prive'), 'expense'),
      incomeByCategory: groupByCategory(monthTxs, 'income'),
    };
  }

  // ---- Debt Summary ----
  function getDebtSummary() {
    const debts = getDebts();
    const receivable = debts.filter(d => d.type === 'receivable' && !d.paid);
    const payable = debts.filter(d => d.type === 'payable' && !d.paid);
    return {
      totalReceivable: receivable.reduce((s, d) => s + d.amount, 0),
      totalPayable: payable.reduce((s, d) => s + d.amount, 0),
      countReceivable: receivable.length,
      countPayable: payable.length,
    };
  }

  // ---- Report: summary for a period ----
  function getReportData(period = 'monthly') {
    const txs = getTransactions();
    let filtered;
    const now = new Date('2025-06-03');

    if (period === 'monthly') {
      filtered = getByMonth(txs, now.getFullYear(), now.getMonth() + 1);
    } else if (period === 'last_month') {
      const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      filtered = getByMonth(txs, prev.getFullYear(), prev.getMonth() + 1);
    } else {
      // 3 bulan terakhir
      filtered = txs.filter(t => {
        const d = new Date(t.date);
        return d.getFullYear() === now.getFullYear() && d.getMonth() >= now.getMonth() - 2;
      });
    }

    const totalInc = sumByType(filtered, 'income');
    // Filter out prive for regular expense total
    const totalExp = filtered.filter(t => t.type === 'expense' && t.category !== 'prive').reduce((s, t) => s + t.amount, 0);
    const totalPrive = filtered.filter(t => t.category === 'prive').reduce((s, t) => s + t.amount, 0);
    
    return {
      incByCat: groupByCategory(filtered, 'income'),
      expByCat: groupByCategory(filtered.filter(t => t.category !== 'prive'), 'expense'),
      totalInc, totalExp, totalPrive,
      profit: totalInc - totalExp,
      txCount: filtered.length,
    };
  }

  // ---- Format Currency ----
  function formatRp(amount) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency', currency: 'IDR',
      minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(amount);
  }

  function formatRpShort(amount) {
    if (amount >= 1000000000) return 'Rp ' + (amount / 1000000000).toFixed(1) + 'M';
    if (amount >= 1000000) return 'Rp ' + (amount / 1000000).toFixed(1) + 'Jt';
    if (amount >= 1000) return 'Rp ' + (amount / 1000).toFixed(0) + 'K';
    return 'Rp ' + amount;
  }

  // ---- Format Date ----
  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  function formatDateShort(dateStr) {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short'
    });
  }

  // ---- Category Helpers ----
  function getCategoryInfo(catKey) {
    return CATEGORIES[catKey] || { label: catKey, color: '#94A3B8' };
  }

  function getAllCategories() { return CATEGORIES; }

  // ---- Public API ----
  return {
    getTransactions, addTransaction, deleteTransaction,
    getDebts, addDebt, toggleDebtPaid, deleteDebt, getDebtSummary,
    getMonthlyData, getCurrentMonthSummary, getReportData,
    groupByCategory, sumByType, getByMonth,
    formatRp, formatRpShort, formatDate, formatDateShort,
    getCategoryInfo, getAllCategories,
    THEME_KEY,
  };
})();
