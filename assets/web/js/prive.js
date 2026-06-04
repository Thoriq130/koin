/* ============================================================
   FinSmart UMKM — Mode Prive (Smart Withdrawal)
   INOVASI UTAMA: Pemisah Uang Pribadi & Usaha dengan Smart Warning
   ============================================================ */

const PriveMode = (() => {
  'use strict';

  function openPriveModal() {
    const modal = document.getElementById('prive-modal');
    if (modal) {
      modal.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      resetForm();
    }
  }

  function closePriveModal() {
    const modal = document.getElementById('prive-modal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  function resetForm() {
    const amountInput = document.getElementById('prive-amount');
    const noteInput = document.getElementById('prive-note');
    const warningBox = document.getElementById('prive-warning');

    if (amountInput) amountInput.value = '';
    if (noteInput) noteInput.value = '';
    if (warningBox) warningBox.style.display = 'none';

    updatePriveStatus();
  }

  // Calculate limits and display warnings
  function updatePriveStatus() {
    const summary = FinData.getCurrentMonthSummary();
    const amountInput = document.getElementById('prive-amount');
    const warningBox = document.getElementById('prive-warning');
    const warningText = document.getElementById('prive-warning-text');

    const labaBersih = summary.profit;
    // Safe limit: 50% of profit. If profit is negative, safe limit is 0.
    const safeLimit = Math.max(0, labaBersih * 0.5);
    const currentlyWithdrawn = summary.priveTotal || 0;

    const inputAmount = parseFloat(amountInput.value) || 0;
    const totalWillBeWithdrawn = currentlyWithdrawn + inputAmount;

    if (totalWillBeWithdrawn > safeLimit) {
      if (warningBox && warningText) {
        warningBox.style.display = 'flex';
        if (labaBersih <= 0) {
          warningText.innerHTML = `<strong>Awas!</strong> Usaha Anda belum mencetak laba bulan ini. Menarik dana pribadi bisa merusak kas operasional.`;
        } else {
          warningText.innerHTML = `<strong>Peringatan!</strong> Penarikan ini membuat total dana pribadi melebihi batas aman dari laba Anda saat ini. Sisa aman Anda hanya <strong>${FinData.formatRp(Math.max(0, safeLimit - currentlyWithdrawn))}</strong>.`;
        }
      }
    } else {
      if (warningBox) warningBox.style.display = 'none';
    }
  }

  function savePrive() {
    const amountInput = document.getElementById('prive-amount');
    const noteInput = document.getElementById('prive-note');
    const dateInput = document.getElementById('prive-date');

    const amount = parseFloat(amountInput.value);
    const note = noteInput.value.trim();
    const date = dateInput ? dateInput.value : '2025-06-03';

    if (!amount || amount <= 0) {
      FinApp.showToast('warning', 'Nominal Kosong', 'Masukkan nominal dana yang ditarik.');
      return;
    }

    // Save as transaction with category 'prive'
    FinData.addTransaction({
      date,
      description: 'Penarikan Pribadi (Prive)' + (note ? ' - ' + note : ''),
      amount,
      type: 'expense',
      category: 'prive',
      payment: 'cash',
    });

    closePriveModal();
    FinApp.showToast('success', 'Prive Tersimpan!', `Penarikan pribadi ${FinData.formatRpShort(amount)} berhasil dicatat.`);
    
    // Refresh page
    FinApp.navigateTo(FinApp.currentPage || 'dashboard');
  }

  // Modal HTML Injector
  function getModalHTML() {
    const summary = FinData.getCurrentMonthSummary();
    const laba = Math.max(0, summary.profit);
    const safeLimit = laba * 0.5;

    return `
    <div class="modal-overlay hidden" id="prive-modal" onclick="if(event.target===this) PriveMode.closePriveModal()">
      <div class="modal-box" style="max-width:480px">
        <div class="modal-header">
          <h3><i data-lucide="wallet"></i> Ambil Dana Pribadi (Prive)</h3>
          <span class="scan-badge-inovasi" style="background: linear-gradient(135deg, #10B981, #059669); box-shadow: 0 0 10px rgba(16,185,129,0.4)">SMART PRIVE</span>
          <button class="modal-close" onclick="PriveMode.closePriveModal()"><i data-lucide="x"></i></button>
        </div>

        <div class="modal-form">
          <div class="prive-info-box" style="background:var(--bg-elevated); padding:16px; border-radius:12px; margin-bottom:20px; border:1px solid var(--border-base)">
            <p style="font-size:0.85rem; color:var(--text-secondary); margin-bottom:4px">Batas Aman Penarikan Saat Ini:</p>
            <p style="font-size:1.4rem; font-weight:800; color:var(--success); font-family:var(--font-display)">${FinData.formatRp(safeLimit)}</p>
          </div>

          <div class="form-group">
            <label for="prive-amount">Jumlah yang Ingin Ditarik (Rp)</label>
            <input type="number" id="prive-amount" placeholder="0" min="1" oninput="PriveMode.updatePriveStatus()" required />
          </div>

          <div class="form-group">
            <label for="prive-date">Tanggal</label>
            <input type="date" id="prive-date" value="2025-06-03" required />
          </div>

          <div class="form-group">
            <label for="prive-note">Keperluan <span style="color:var(--text-muted);font-weight:400">(opsional)</span></label>
            <input type="text" id="prive-note" placeholder="Contoh: Belanja dapur rumah..." />
          </div>

          <!-- Smart Warning Box -->
          <div id="prive-warning" style="display:none; padding:12px 16px; background:rgba(239, 68, 68, 0.1); border-left:4px solid var(--danger); border-radius:0 8px 8px 0; margin-bottom:20px; align-items:flex-start; gap:10px">
            <i data-lucide="alert-triangle" style="color:var(--danger); width:20px; height:20px; flex-shrink:0; margin-top:2px"></i>
            <p id="prive-warning-text" style="font-size:0.85rem; color:var(--text-primary); line-height:1.4"></p>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn-secondary" onclick="PriveMode.closePriveModal()">Batal</button>
            <button type="button" class="btn-primary" onclick="PriveMode.savePrive()">
              <i data-lucide="save"></i> Catat Prive
            </button>
          </div>
        </div>
      </div>
    </div>`;
  }

  // Make updatePriveStatus available globally for HTML oninput
  return { openPriveModal, closePriveModal, savePrive, updatePriveStatus, getModalHTML };
})();
