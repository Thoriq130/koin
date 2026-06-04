/* ============================================================
   FinSmart UMKM — Debts (Utang & Piutang) Module
   Kelola catatan utang dan piutang usaha
   ============================================================ */

const DebtsPage = (() => {
  'use strict';

  let currentFilter = 'all'; // 'all' | 'receivable' | 'payable'
  let selectedType = 'receivable'; // for modal form

  function render() {
    const summary = FinData.getDebtSummary();
    const debts = getFilteredDebts();

    const html = `
      <div class="page-header anim-fade-in-down">
        <div class="page-title-section">
          <h1 class="page-title">Catatan Utang & Piutang</h1>
          <p class="page-subtitle">Kelola utang dan piutang usaha Anda</p>
        </div>
        <div class="page-actions">
          <button class="btn-primary" onclick="DebtsPage.openDebtModal()">
            <i data-lucide="plus"></i> Tambah Catatan
          </button>
        </div>
      </div>

      <!-- Summary Cards -->
      <div class="kpi-grid" style="grid-template-columns: repeat(2, 1fr)">
        <div class="kpi-card success anim-fade-in-up anim-delay-1">
          <div class="kpi-header">
            <div class="kpi-icon success"><i data-lucide="arrow-up-right"></i></div>
          </div>
          <div class="kpi-value amount-positive">${FinData.formatRp(summary.totalReceivable)}</div>
          <div class="kpi-label">Total Piutang</div>
          <div class="kpi-footer">${summary.countReceivable} catatan belum lunas — orang yang utang ke kita</div>
        </div>
        <div class="kpi-card danger anim-fade-in-up anim-delay-2">
          <div class="kpi-header">
            <div class="kpi-icon danger"><i data-lucide="arrow-down-left"></i></div>
          </div>
          <div class="kpi-value amount-negative">${FinData.formatRp(summary.totalPayable)}</div>
          <div class="kpi-label">Total Utang</div>
          <div class="kpi-footer">${summary.countPayable} catatan belum lunas — kita yang utang</div>
        </div>
      </div>

      <!-- Tab Filter -->
      <div class="period-tabs anim-fade-in-up anim-delay-2" id="debt-tabs" style="margin-bottom:20px">
        <button class="period-tab ${currentFilter === 'all' ? 'active' : ''}" onclick="DebtsPage.filterDebts('all', this)">
          Semua
        </button>
        <button class="period-tab ${currentFilter === 'receivable' ? 'active' : ''}" onclick="DebtsPage.filterDebts('receivable', this)">
          <i data-lucide="arrow-up-right" style="width:14px;height:14px"></i> Piutang
        </button>
        <button class="period-tab ${currentFilter === 'payable' ? 'active' : ''}" onclick="DebtsPage.filterDebts('payable', this)">
          <i data-lucide="arrow-down-left" style="width:14px;height:14px"></i> Utang
        </button>
      </div>

      <!-- Debt List -->
      <div class="card anim-fade-in-up anim-delay-3">
        <div class="card-header">
          <div>
            <p class="card-title"><i data-lucide="notebook-pen"></i> Daftar Catatan</p>
            <p class="card-subtitle">${debts.length} catatan ditampilkan</p>
          </div>
        </div>
        <div id="debt-list">
          ${debts.length > 0 ? debts.map(debt => renderDebtItem(debt)).join('') : renderEmptyState()}
        </div>
      </div>

      <!-- Debt Modal -->
      <div class="modal-overlay hidden" id="debt-modal" onclick="if(event.target===this) DebtsPage.closeDebtModal()">
        <div class="modal-box" style="max-width:480px">
          <div class="modal-header">
            <h3><i data-lucide="file-plus"></i> Tambah Catatan Baru</h3>
            <button class="modal-close" onclick="DebtsPage.closeDebtModal()">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="modal-form">
            <!-- Type Toggle -->
            <div class="form-group">
              <label>Tipe</label>
              <div class="type-toggle" id="debt-type-toggle">
                <button type="button" class="type-btn active" data-type="receivable" onclick="DebtsPage._setType('receivable', this)">
                  <i data-lucide="arrow-up-right"></i> Piutang
                </button>
                <button type="button" class="type-btn" data-type="payable" onclick="DebtsPage._setType('payable', this)">
                  <i data-lucide="arrow-down-left"></i> Utang
                </button>
              </div>
            </div>

            <!-- Name -->
            <div class="form-group">
              <label for="debt-name">Nama</label>
              <input type="text" id="debt-name" placeholder="Contoh: Pak Budi, Supplier Jaya..." required />
            </div>

            <!-- Amount -->
            <div class="form-group">
              <label for="debt-amount">Jumlah (Rp)</label>
              <input type="number" id="debt-amount" placeholder="500000" min="1" required />
            </div>

            <!-- Due Date -->
            <div class="form-group">
              <label for="debt-due">Tanggal Jatuh Tempo</label>
              <input type="date" id="debt-due" required />
            </div>

            <!-- Note -->
            <div class="form-group">
              <label for="debt-note">Catatan <span style="color:var(--text-muted);font-weight:400">(opsional)</span></label>
              <textarea id="debt-note" rows="2" placeholder="Keterangan tambahan..."></textarea>
            </div>

            <!-- Buttons -->
            <div class="modal-actions">
              <button type="button" class="btn-secondary" onclick="DebtsPage.closeDebtModal()">Batal</button>
              <button type="button" class="btn-primary" onclick="DebtsPage.saveDebt()">
                <i data-lucide="save"></i> Simpan
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('page-container').innerHTML = html;
    lucide.createIcons();
  }

  function renderDebtItem(debt) {
    const isReceivable = debt.type === 'receivable';
    const typeColor = isReceivable ? 'amount-positive' : 'amount-negative';
    const paidClass = debt.paid ? 'badge-success' : 'badge-warning';
    const statusText = debt.paid ? 'Lunas' : 'Belum Lunas';

    // Check if overdue
    const now = new Date('2025-06-03');
    const due = new Date(debt.dueDate);
    const isOverdue = !debt.paid && due < now;

    return `
      <div class="debt-item ${debt.paid ? 'debt-paid' : ''} ${isOverdue ? 'debt-overdue' : ''}">
        <div class="debt-info">
          <p class="debt-name">
            ${isReceivable
              ? '<i data-lucide="arrow-up-right" style="width:14px;height:14px;color:var(--success)"></i>'
              : '<i data-lucide="arrow-down-left" style="width:14px;height:14px;color:var(--danger)"></i>'}
            ${debt.name}
          </p>
          <p class="debt-note">${debt.note || '-'}</p>
          <p class="debt-date">
            <i data-lucide="calendar" style="width:12px;height:12px"></i>
            Jatuh tempo: ${FinData.formatDate(debt.dueDate)}
            ${isOverdue ? '<span style="color:var(--danger);font-weight:600;margin-left:6px">⚠ Lewat jatuh tempo</span>' : ''}
          </p>
        </div>
        <div class="debt-right">
          <p class="debt-amount ${typeColor}">
            ${isReceivable ? '+' : '-'}${FinData.formatRp(debt.amount)}
          </p>
          <span class="badge ${paidClass}" style="font-size:0.72rem">${statusText}</span>
          <div class="debt-actions">
            <button class="btn-icon" onclick="DebtsPage.togglePaid('${debt.id}')" title="${debt.paid ? 'Tandai Belum Lunas' : 'Tandai Lunas'}">
              <i data-lucide="${debt.paid ? 'rotate-ccw' : 'check-circle'}" style="width:16px;height:16px;color:${debt.paid ? 'var(--warning)' : 'var(--success)'}"></i>
            </button>
            <button class="btn-icon" onclick="DebtsPage.deleteDebt('${debt.id}')" title="Hapus">
              <i data-lucide="trash-2" style="width:16px;height:16px;color:var(--danger)"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderEmptyState() {
    return `
      <div style="text-align:center; padding:48px 20px; color:var(--text-muted)">
        <i data-lucide="inbox" style="width:48px;height:48px;margin-bottom:12px;opacity:0.4"></i>
        <h3 style="font-size:1rem; font-weight:600; margin-bottom:4px; color:var(--text-secondary)">Belum ada catatan</h3>
        <p style="font-size:0.85rem">Klik "Tambah Catatan" untuk mulai mencatat utang & piutang</p>
      </div>
    `;
  }

  function getFilteredDebts() {
    const all = FinData.getDebts();
    if (currentFilter === 'all') return all;
    return all.filter(d => d.type === currentFilter);
  }

  // ---- Modal Controls ----
  function openDebtModal() {
    selectedType = 'receivable';
    const modal = document.getElementById('debt-modal');
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      // Reset form
      const nameEl = document.getElementById('debt-name');
      const amountEl = document.getElementById('debt-amount');
      const dueEl = document.getElementById('debt-due');
      const noteEl = document.getElementById('debt-note');
      if (nameEl) nameEl.value = '';
      if (amountEl) amountEl.value = '';
      if (dueEl) dueEl.value = '';
      if (noteEl) noteEl.value = '';
      // Reset type toggle
      document.querySelectorAll('#debt-type-toggle .type-btn').forEach((b, i) => {
        b.classList.toggle('active', i === 0);
      });
      lucide.createIcons();
    }
  }

  function closeDebtModal() {
    const modal = document.getElementById('debt-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  function _setType(type, btn) {
    selectedType = type;
    document.querySelectorAll('#debt-type-toggle .type-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
  }

  function saveDebt() {
    const name = document.getElementById('debt-name')?.value?.trim();
    const amount = parseFloat(document.getElementById('debt-amount')?.value);
    const dueDate = document.getElementById('debt-due')?.value;
    const note = document.getElementById('debt-note')?.value?.trim();

    if (!name || !amount || !dueDate) {
      FinApp.showToast('error', 'Data Tidak Lengkap', 'Isi nama, jumlah, dan tanggal jatuh tempo.');
      return;
    }

    FinData.addDebt({
      name,
      amount,
      type: selectedType,
      date: '2025-06-03', // current date
      dueDate,
      note: note || '',
    });

    closeDebtModal();
    FinApp.showToast('success', 'Catatan Disimpan! ✅',
      `${selectedType === 'receivable' ? 'Piutang' : 'Utang'} ${FinData.formatRpShort(amount)} — ${name} berhasil dicatat.`);
    render();
  }

  // ---- Actions ----
  function togglePaid(id) {
    const debt = FinData.toggleDebtPaid(id);
    if (debt) {
      FinApp.showToast('success',
        debt.paid ? 'Ditandai Lunas ✅' : 'Ditandai Belum Lunas',
        `${debt.name} — ${FinData.formatRpShort(debt.amount)}`);
    }
    render();
  }

  function deleteDebt(id) {
    if (!confirm('Hapus catatan ini?')) return;
    FinData.deleteDebt(id);
    FinApp.showToast('success', 'Dihapus', 'Catatan utang/piutang berhasil dihapus.');
    render();
  }

  function filterDebts(type, btn) {
    currentFilter = type;
    if (btn) {
      document.querySelectorAll('#debt-tabs .period-tab').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
    }
    // Re-render list only
    const debts = getFilteredDebts();
    const listEl = document.getElementById('debt-list');
    if (listEl) {
      listEl.innerHTML = debts.length > 0 ? debts.map(d => renderDebtItem(d)).join('') : renderEmptyState();
      lucide.createIcons();
    }
    // Update subtitle count
    const subtitle = document.querySelector('.card-subtitle');
    if (subtitle) subtitle.textContent = `${debts.length} catatan ditampilkan`;
  }

  return { render, openDebtModal, closeDebtModal, saveDebt, togglePaid, deleteDebt, filterDebts, _setType };
})();
