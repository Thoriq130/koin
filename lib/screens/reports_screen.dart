import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:lucide_icons/lucide_icons.dart';
import '../data/fin_data.dart';

class ReportsScreen extends StatelessWidget {
  const ReportsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final summary = FinData.getSummary();
    final profit = summary['profit']!;
    
    // Calculate category breakdown for expenses
    double prive = summary['prive']!.toDouble();
    double otherExpense = (summary['expense']!).toDouble(); // in our logic, 'expense' summary already excluded prive
    double totalExp = prive + otherExpense;
    
    List<PieChartSectionData> pieData = [];
    if (totalExp > 0) {
      if (otherExpense > 0) {
        pieData.add(PieChartSectionData(
          color: Colors.red.shade400,
          value: otherExpense,
          title: '${((otherExpense/totalExp)*100).toStringAsFixed(1)}%',
          radius: 50,
          titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
        ));
      }
      if (prive > 0) {
        pieData.add(PieChartSectionData(
          color: Colors.orange.shade400,
          value: prive,
          title: '${((prive/totalExp)*100).toStringAsFixed(1)}%',
          radius: 50,
          titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.white),
        ));
      }
    } else {
      pieData.add(PieChartSectionData(
        color: Colors.grey.shade300,
        value: 1,
        title: '0%',
        radius: 50,
        titleStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold, color: Colors.black54),
      ));
    }

    return SafeArea(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Laporan Keuangan', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                Text('Ringkasan bulan ini', style: TextStyle(color: Color(0xFF64748B))),
              ],
            ),
          ),
          
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: [
                // Net Profit Card
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: profit >= 0 ? Colors.green.shade50 : Colors.red.shade50,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: profit >= 0 ? Colors.green.shade200 : Colors.red.shade200),
                  ),
                  child: Column(
                    children: [
                      Text('Laba / Rugi Bersih', style: TextStyle(color: profit >= 0 ? Colors.green.shade700 : Colors.red.shade700)),
                      const SizedBox(height: 5),
                      Text(
                        FinData.formatRp(profit),
                        style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: profit >= 0 ? Colors.green.shade700 : Colors.red.shade700),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),

                // Chart Card
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: const Color(0xFFE2E8F0)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Komposisi Pengeluaran', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                      const SizedBox(height: 20),
                      SizedBox(
                        height: 200,
                        child: PieChart(
                          PieChartData(
                            sectionsSpace: 2,
                            centerSpaceRadius: 40,
                            sections: pieData,
                          ),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          _buildLegend(Colors.red.shade400, 'Operasional (${FinData.formatRp(otherExpense.toInt())})'),
                          const SizedBox(width: 15),
                          _buildLegend(Colors.orange.shade400, 'Prive (${FinData.formatRp(prive.toInt())})'),
                        ],
                      )
                    ],
                  ),
                ),
                
                const SizedBox(height: 20),
                
                // Print Button
                SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 15),
                      side: const BorderSide(color: Color(0xFF2563EB)),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    ),
                    onPressed: () {
                      // Logic untuk print PDF akan ditambahkan nanti
                      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Fitur cetak PDF akan segera hadir.')));
                    },
                    icon: const Icon(LucideIcons.printer, color: Color(0xFF2563EB)),
                    label: const Text('Cetak Laporan', style: TextStyle(color: Color(0xFF2563EB), fontWeight: FontWeight.bold)),
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLegend(Color color, String label) {
    return Row(
      children: [
        Container(width: 12, height: 12, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 5),
        Text(label, style: const TextStyle(fontSize: 12, color: Colors.black87)),
      ],
    );
  }
}
