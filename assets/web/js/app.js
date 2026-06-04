/* ============================================================
   FinSmart UMKM — App Controller (Simplified)
   Handles routing, modal, toast, theme toggle
   ============================================================ */

const FinApp = (() => {
  'use strict';

  let currentPage = 'dashboard';

  // ---- Initialize ----
  function init() {
    // Inject PriveMode modal into body
    if (typeof PriveMode !== 'undefined') {
      document.body.insertAdjacentHTML('beforeend', PriveMode.getModalHTML());
      lucide.createIcons(); // re-init icons for injected modal
    }

    // Hide splash after animation
    setTimeout(() => {
      const splash = document.getElementById('splash-screen');
      if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => {
          splash.style.display = 'none';
          document.getElementById('app').classList.remove('hidden');
        }, 500);
      }
    }, 1800);

    setupNavigation();
    setupModal();
    setupSidebar();

    // Clear old localStorage if structure changed
    // localStorage.removeItem('finsmart_transactions');
    // localStorage.removeItem('finsmart_debts');

    // Render default page
    setTimeout(() => navigateTo('dashboard'), 2000);
  }

  // ---- Navigation ----
  function setupNavigation() {
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.dataset.page;
        navigateTo(page);

        // Close mobile sidebar
        document.getElementById('sidebar').classList.remove('mobile-open');
      });
    });
  }

  function navigateTo(page) {
    currentPage = page;

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll(`.nav-item[data-page="${page}"]`).forEach(el => el.classList.add('active'));

    // Update breadcrumb
    const breadcrumb = document.getElementById('breadcrumb');
    const pageNames = {
      dashboard: 'Dashboard',
      transactions: 'Transaksi',
      debts: 'Utang & Piutang',
      reports: 'Laporan Keuangan',
    };
    if (breadcrumb) breadcrumb.innerHTML = `<span>${pageNames[page] || page}</span>`;

    // Render page
    const renderers = {
      dashboard: () => DashboardPage.render(),
      transactions: () => TransactionsPage.render(),
      debts: () => DebtsPage.render(),
      reports: () => ReportsPage.render(),
    };

    if (renderers[page]) {
      renderers[page]();
    }
  }

  // ---- Sidebar ----
  function setupSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');
    const mobileBtn = document.getElementById('mobile-menu-btn');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
      });
    }

    if (mobileBtn) {
      mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });
    }

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 &&
          sidebar.classList.contains('mobile-open') &&
          !sidebar.contains(e.target) &&
          e.target !== mobileBtn) {
        sidebar.classList.remove('mobile-open');
      }
    });
  }

  // ---- Transaction Modal ----
  function setupModal() {
    const modal = document.getElementById('transaction-modal');
    const form = document.getElementById('transaction-form');
    const closeBtn = document.getElementById('close-modal');
    const cancelBtn = document.getElementById('cancel-modal');
    const typeIncome = document.getElementById('type-income');
    const typeExpense = document.getElementById('type-expense');
    const categorySelect = document.getElementById('tx-category');

    let selectedType = 'income';

    function updateCategories() {
      const cats = FinData.getAllCategories();
      categorySelect.innerHTML = Object.entries(cats)
        .filter(([, v]) => v.type === selectedType)
        .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
        .join('');
    }

    if (typeIncome) {
      typeIncome.addEventListener('click', () => {
        selectedType = 'income';
        typeIncome.classList.add('active');
        typeExpense.classList.remove('active');
        updateCategories();
      });
    }

    if (typeExpense) {
      typeExpense.addEventListener('click', () => {
        selectedType = 'expense';
        typeExpense.classList.add('active');
        typeIncome.classList.remove('active');
        updateCategories();
      });
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const tx = {
          date: document.getElementById('tx-date').value,
          description: document.getElementById('tx-description').value,
          amount: parseInt(document.getElementById('tx-amount').value),
          type: selectedType,
          category: categorySelect.value,
          payment: document.getElementById('tx-payment').value,
        };

        if (!tx.date || !tx.description || !tx.amount) {
          showToast('warning', 'Form Belum Lengkap', 'Mohon isi semua field yang wajib.');
          return;
        }

        FinData.addTransaction(tx);
        showToast('success', 'Berhasil!', `Transaksi "${tx.description}" berhasil disimpan.`);
        closeModal();
        form.reset();
        selectedType = 'income';
        typeIncome.classList.add('active');
        typeExpense.classList.remove('active');
        updateCategories();

        // Refresh page
        navigateTo(currentPage);
      });
    }

    function closeModal() {
      if (modal) modal.classList.add('hidden');
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }

    // Initialize categories
    updateCategories();

    // Set default date
    const dateInput = document.getElementById('tx-date');
    if (dateInput) dateInput.value = '2025-06-03';
  }

  function openTransactionModal() {
    const modal = document.getElementById('transaction-modal');
    if (modal) modal.classList.remove('hidden');
  }

  // ---- Toast Notifications ----
  function showToast(type, title, msg) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: 'check-circle', error: 'x-circle', warning: 'alert-triangle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || 'info'}"></i>
      <div class="toast-content">
        <p class="toast-title">${title}</p>
        <p class="toast-msg">${msg}</p>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">
        <i data-lucide="x"></i>
      </button>
    `;
    container.appendChild(toast);
    lucide.createIcons({ nodes: [toast] });

    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

  // ---- Public API ----
  return { init, navigateTo, openTransactionModal, showToast };
})();

// ---- Boot ----
document.addEventListener('DOMContentLoaded', () => FinApp.init());
