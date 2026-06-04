import 'package:flutter/material.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../data/fin_data.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  void _showSmartPriveModal() {
    final summary = FinData.getSummary();
    final profit = summary['profit']!;
    final maxSafe = (profit * 0.5).toInt();
    final currentPrive = summary['prive']!;
    
    final TextEditingController amountController = TextEditingController();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            final inputAmount = int.tryParse(amountController.text) ?? 0;
            final isDanger = (currentPrive + inputAmount) > maxSafe;

            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 20, right: 20, top: 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Tarik Dana Pribadi (Prive)', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 10),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.blue.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Batas Aman Penarikan Saat Ini:', style: TextStyle(fontSize: 12, color: Colors.blueGrey)),
                        Text(FinData.formatRp(maxSafe), style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Colors.green)),
                      ],
                    ),
                  ),
                  const SizedBox(height: 15),
                  TextField(
                    controller: amountController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Nominal Penarikan (Rp)',
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (val) {
                      setModalState(() {});
                    },
                  ),
                  const SizedBox(height: 10),
                  if (isDanger)
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(color: Colors.red.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
                      child: Row(
                        children: [
                          const Icon(LucideIcons.alertTriangle, color: Colors.red, size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Peringatan! Penarikan ini membuat total dana pribadi melebihi batas aman dari laba Anda saat ini.',
                              style: TextStyle(color: Colors.red.shade700, fontSize: 12),
                            ),
                          ),
                        ],
                      ),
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
                        if (inputAmount > 0) {
                          FinData.addTransaction(Transaction(
                            id: DateTime.now().millisecondsSinceEpoch.toString(),
                            date: DateTime.now().toString().substring(0, 10),
                            description: 'Penarikan Pribadi (Prive)',
                            amount: inputAmount,
                            type: 'expense',
                            category: 'prive',
                          ));
                          Navigator.pop(context);
                          setState(() {}); // refresh dashboard
                        }
                      },
                      child: const Text('Tarik Dana', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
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

  void _showTutupKasModal() {
    final summary = FinData.getSummary();
    final expectedCash = summary['profit']!; // Laba bersih represents expected cash
    final TextEditingController cashController = TextEditingController();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            final inputCash = int.tryParse(cashController.text) ?? 0;
            final diff = inputCash - expectedCash;
            final isBalanced = diff == 0 && cashController.text.isNotEmpty;
            final isUnbalanced = diff != 0 && cashController.text.isNotEmpty;

            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 20, right: 20, top: 20,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Tutup Kas (Audit Harian)', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 10),
                  const Text('Berapa jumlah uang fisik yang ada di laci Anda saat ini?', style: TextStyle(fontSize: 12, color: Colors.blueGrey)),
                  const SizedBox(height: 15),
                  TextField(
                    controller: cashController,
                    keyboardType: TextInputType.number,
                    decoration: const InputDecoration(
                      labelText: 'Nominal Uang Fisik (Rp)',
                      border: OutlineInputBorder(),
                    ),
                    onChanged: (val) {
                      setModalState(() {});
                    },
                  ),
                  const SizedBox(height: 15),
                  if (isBalanced)
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(color: Colors.green.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
                      child: const Row(
                        children: [
                          Icon(LucideIcons.checkCircle, color: Colors.green, size: 20),
                          SizedBox(width: 8),
                          Expanded(child: Text('Kas Sesuai! Tidak ada selisih.', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold))),
                        ],
                      ),
                    ),
                  if (isUnbalanced)
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(color: Colors.red.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(LucideIcons.alertOctagon, color: Colors.red, size: 20),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  diff < 0 ? 'Terdapat selisih KURANG sebesar ${FinData.formatRp(diff.abs())}' : 'Terdapat selisih LEBIH sebesar ${FinData.formatRp(diff.abs())}',
                                  style: const TextStyle(color: Colors.red, fontWeight: FontWeight.bold),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          SizedBox(
                            width: double.infinity,
                            child: ElevatedButton(
                              style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
                              onPressed: () {
                                FinData.addTransaction(Transaction(
                                  id: DateTime.now().millisecondsSinceEpoch.toString(),
                                  date: DateTime.now().toString().substring(0, 10),
                                  description: diff < 0 ? 'Penyesuaian Kas (Hilang/Kurang)' : 'Penyesuaian Kas (Lebih/Lupa Catat)',
                                  amount: diff.abs(),
                                  type: diff < 0 ? 'expense' : 'income',
                                  category: 'reconciliation',
                                ));
                                Navigator.pop(context);
                                setState(() {});
                                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Kas berhasil disesuaikan.')));
                              },
                              child: const Text('Sesuaikan Catatan', style: TextStyle(color: Colors.white)),
                            ),
                          )
                        ],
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
    final summary = FinData.getSummary();

    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Halo, Bu Sari', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                  Text('Warung Makan Bu Sari', style: TextStyle(color: Color(0xFF64748B))),
                ],
              ),
              CircleAvatar(
                backgroundColor: const Color(0xFF2563EB).withOpacity(0.1),
                child: const Text('WM', style: TextStyle(color: Color(0xFF2563EB), fontWeight: FontWeight.bold)),
              )
            ],
          ),
          const SizedBox(height: 25),
          
          // Smart Prive Widget
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              gradient: const LinearGradient(colors: [Color(0xFF2563EB), Color(0xFF1D4ED8)]),
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(color: const Color(0xFF2563EB).withOpacity(0.3), blurRadius: 15, offset: const Offset(0, 5)),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Row(
                      children: [
                        Icon(LucideIcons.shieldCheck, color: Colors.white, size: 20),
                        SizedBox(width: 8),
                        Text('Keamanan Kas & Prive', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(color: Colors.white.withOpacity(0.2), borderRadius: BorderRadius.circular(10)),
                      child: const Text('SMART PRIVE', style: TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold)),
                    )
                  ],
                ),
                const SizedBox(height: 15),
                const Text('Pisahkan uang usaha & pribadi agar bisnis tetap sehat.', style: TextStyle(color: Colors.white70, fontSize: 12)),
                const SizedBox(height: 15),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Sisa Aman Prive:', style: TextStyle(color: Colors.white70, fontSize: 12)),
                        Text(FinData.formatRp(summary['profit']! > 0 ? (summary['profit']! * 0.5 - summary['prive']!).toInt() : 0), 
                             style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
                      ],
                    ),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Colors.white,
                        foregroundColor: const Color(0xFF2563EB),
                        elevation: 0,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      onPressed: _showSmartPriveModal,
                      child: const Text('Ambil Prive'),
                    )
                  ],
                )
              ],
            ),
          ),
          
          const SizedBox(height: 15),
          
          // Tutup Kas Button
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              style: OutlinedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 15),
                side: const BorderSide(color: Color(0xFF0F172A)),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
              ),
              onPressed: _showTutupKasModal,
              icon: const Icon(LucideIcons.checkSquare, color: Color(0xFF0F172A)),
              label: const Text('Tutup Kas (Audit Harian)', style: TextStyle(color: Color(0xFF0F172A), fontWeight: FontWeight.bold)),
            ),
          ),
          
          const SizedBox(height: 25),
          const Text('Ringkasan Keuangan', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 15),
          
          // KPIs
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 15,
            mainAxisSpacing: 15,
            childAspectRatio: 1.5,
            children: [
              _buildKpiCard('Pemasukan', FinData.formatRp(summary['income']!), LucideIcons.trendingUp, Colors.green),
              _buildKpiCard('Pengeluaran', FinData.formatRp(summary['expense']!), LucideIcons.trendingDown, Colors.red),
              _buildKpiCard('Laba Operasional', FinData.formatRp(summary['profit']!), LucideIcons.wallet, Colors.blue),
              _buildKpiCard('Total Prive', FinData.formatRp(summary['prive']!), LucideIcons.userMinus, Colors.orange),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildKpiCard(String title, String amount, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE2E8F0)),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.02), blurRadius: 5)],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(6)),
                child: Icon(icon, color: color, size: 16),
              ),
              const SizedBox(width: 8),
              Expanded(child: Text(title, style: const TextStyle(fontSize: 11, color: Color(0xFF64748B)), overflow: TextOverflow.ellipsis)),
            ],
          ),
          const SizedBox(height: 10),
          Text(amount, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
        ],
      ),
    );
  }
}
