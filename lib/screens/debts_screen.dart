import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../data/fin_data.dart';

class DebtsScreen extends StatefulWidget {
  const DebtsScreen({super.key});

  @override
  State<DebtsScreen> createState() => _DebtsScreenState();
}

class _DebtsScreenState extends State<DebtsScreen> {
  String _filter = 'all'; // all, piutang, utang

  void _showAddDebtModal() {
    String type = 'piutang';
    final TextEditingController nameController = TextEditingController();
    final TextEditingController amountController = TextEditingController();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 20, right: 20, top: 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Tambah Catatan', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 15),
                  
                  // Toggle Type
                  Row(
                    children: [
                      Expanded(
                        child: GestureDetector(
                          onTap: () => setModalState(() => type = 'piutang'),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            decoration: BoxDecoration(
                              color: type == 'piutang' ? Colors.green.withOpacity(0.1) : Colors.grey.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: type == 'piutang' ? Colors.green : Colors.transparent),
                            ),
                            alignment: Alignment.center,
                            child: Text('Piutang', style: TextStyle(color: type == 'piutang' ? Colors.green : Colors.black54, fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: GestureDetector(
                          onTap: () => setModalState(() => type = 'utang'),
                          child: Container(
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            decoration: BoxDecoration(
                              color: type == 'utang' ? Colors.red.withOpacity(0.1) : Colors.grey.withOpacity(0.1),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(color: type == 'utang' ? Colors.red : Colors.transparent),
                            ),
                            alignment: Alignment.center,
                            child: Text('Utang', style: TextStyle(color: type == 'utang' ? Colors.red : Colors.black54, fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 15),

                  TextField(
                    controller: nameController,
                    decoration: const InputDecoration(labelText: 'Nama Orang/Toko', border: OutlineInputBorder()),
                  ),
                  const SizedBox(height: 15),
                  TextField(
                    controller: amountController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(labelText: 'Nominal (Rp)', border: OutlineInputBorder()),
                  ),
                  const SizedBox(height: 20),
                  
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF2563EB),
                        padding: const EdgeInsets.symmetric(vertical: 15),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      ),
                      onPressed: () {
                        final amount = int.tryParse(amountController.text) ?? 0;
                        final name = nameController.text;
                        if (amount > 0 && name.isNotEmpty) {
                          FinData.debts.add(Debt(
                            id: DateTime.now().millisecondsSinceEpoch.toString(),
                            type: type,
                            name: name,
                            amount: amount,
                            date: DateTime.now().toString().substring(0, 10),
                          ));
                          FinData.saveData();
                          Navigator.pop(context);
                          setState(() {});
                        }
                      },
                      child: const Text('Simpan', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                    ),
                  ),
                  const SizedBox(height: 20),
                ],
              ),
            );
          },
        );
      }
    );
  }

  @override
  Widget build(BuildContext context) {
    List<Debt> filtered = FinData.debts;
    if (_filter != 'all') {
      filtered = filtered.where((d) => d.type == _filter).toList();
    }

    // Summaries
    int totalPiutang = 0;
    int totalUtang = 0;
    for (var d in FinData.debts) {
      if (!d.paid) {
        if (d.type == 'piutang') totalPiutang += d.amount;
        if (d.type == 'utang') totalUtang += d.amount;
      }
    }

    return SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.all(20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Catatan Utang', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                    Text('Kelola piutang & utang', style: TextStyle(color: Color(0xFF64748B))),
                  ],
                ),
                ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF2563EB),
                    foregroundColor: Colors.white,
                    elevation: 0,
                  ),
                  onPressed: _showAddDebtModal,
                  icon: const Icon(LucideIcons.plus, size: 16),
                  label: const Text('Catat'),
                ),
              ],
            ),
          ),
          
          // Summary Cards
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              children: [
                Expanded(child: _buildSummaryCard('Piutang (Uang Masuk)', totalPiutang, Colors.green)),
                const SizedBox(width: 15),
                Expanded(child: _buildSummaryCard('Utang (Uang Keluar)', totalUtang, Colors.red)),
              ],
            ),
          ),
          const SizedBox(height: 20),

          // Tabs
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              children: [
                _buildTab('Semua', 'all'),
                const SizedBox(width: 10),
                _buildTab('Piutang', 'piutang'),
                const SizedBox(width: 10),
                _buildTab('Utang', 'utang'),
              ],
            ),
          ),
          const SizedBox(height: 10),

          // List
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(20),
              itemCount: filtered.length,
              itemBuilder: (context, index) {
                final debt = filtered[index];
                final isPiutang = debt.type == 'piutang';
                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    color: debt.paid ? Colors.grey.shade50 : Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(10),
                        decoration: BoxDecoration(
                          color: isPiutang ? Colors.green.withOpacity(0.1) : Colors.red.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(
                          isPiutang ? LucideIcons.arrowUpRight : LucideIcons.arrowDownLeft,
                          color: isPiutang ? Colors.green : Colors.red,
                          size: 20,
                        ),
                      ),
                      const SizedBox(width: 15),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(debt.name, style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, decoration: debt.paid ? TextDecoration.lineThrough : null)),
                            Text(debt.date, style: const TextStyle(color: Colors.grey, fontSize: 12)),
                          ],
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            FinData.formatRp(debt.amount),
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: debt.paid ? Colors.grey : (isPiutang ? Colors.green : Colors.red),
                              decoration: debt.paid ? TextDecoration.lineThrough : null,
                            ),
                          ),
                          const SizedBox(height: 5),
                          if (!debt.paid)
                            InkWell(
                              onTap: () {
                                setState(() {
                                  debt.paid = true;
                                  FinData.saveData();
                                });
                              },
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(color: const Color(0xFF2563EB), borderRadius: BorderRadius.circular(4)),
                                child: const Text('Tandai Lunas', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                              ),
                            )
                          else
                            const Text('LUNAS', style: TextStyle(color: Colors.grey, fontSize: 10, fontWeight: FontWeight.bold))
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryCard(String title, int amount, Color color) {
    return Container(
      padding: const EdgeInsets.all(15),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE2E8F0)),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.02), blurRadius: 5)],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B))),
          const SizedBox(height: 8),
          Text(FinData.formatRp(amount), style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: color)),
        ],
      ),
    );
  }

  Widget _buildTab(String label, String value) {
    final isActive = _filter == value;
    return GestureDetector(
      onTap: () => setState(() => _filter = value),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isActive ? const Color(0xFF2563EB) : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: isActive ? const Color(0xFF2563EB) : const Color(0xFFE2E8F0)),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isActive ? Colors.white : const Color(0xFF64748B),
            fontWeight: FontWeight.bold,
            fontSize: 12,
          ),
        ),
      ),
    );
  }
}
