import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class Transaction {
  final String id;
  final String date;
  final String description;
  final int amount;
  final String type; // 'income' or 'expense'
  final String category;
  
  Transaction({
    required this.id,
    required this.date,
    required this.description,
    required this.amount,
    required this.type,
    required this.category,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'date': date,
        'description': description,
        'amount': amount,
        'type': type,
        'category': category,
      };

  factory Transaction.fromJson(Map<String, dynamic> json) => Transaction(
        id: json['id'],
        date: json['date'],
        description: json['description'],
        amount: json['amount'],
        type: json['type'],
        category: json['category'],
      );
}

class Debt {
  final String id;
  final String type; // 'piutang' or 'utang'
  final String name;
  final int amount;
  final String date;
  bool paid;

  Debt({
    required this.id,
    required this.type,
    required this.name,
    required this.amount,
    required this.date,
    this.paid = false,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'type': type,
        'name': name,
        'amount': amount,
        'date': date,
        'paid': paid,
      };

  factory Debt.fromJson(Map<String, dynamic> json) => Debt(
        id: json['id'],
        type: json['type'],
        name: json['name'],
        amount: json['amount'],
        date: json['date'],
        paid: json['paid'] ?? false,
      );
}

class FinData {
  static const String txKey = 'finsmart_transactions';
  static const String debtsKey = 'finsmart_debts';
  
  static List<Transaction> transactions = [];
  static List<Debt> debts = [];

  static Future<void> loadData() async {
    final prefs = await SharedPreferences.getInstance();
    
    final txString = prefs.getString(txKey);
    if (txString != null) {
      final List<dynamic> decoded = jsonDecode(txString);
      transactions = decoded.map((e) => Transaction.fromJson(e)).toList();
    } else {
      // Seed data
      transactions = [
        Transaction(id: '1', date: '2026-06-01', description: 'Penjualan Harian', amount: 500000, type: 'income', category: 'sales'),
        Transaction(id: '2', date: '2026-06-02', description: 'Beli Bahan Baku', amount: 150000, type: 'expense', category: 'materials'),
      ];
      await saveData();
    }

    final debtsString = prefs.getString(debtsKey);
    if (debtsString != null) {
      final List<dynamic> decoded = jsonDecode(debtsString);
      debts = decoded.map((e) => Debt.fromJson(e)).toList();
    }
  }

  static Future<void> saveData() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(txKey, jsonEncode(transactions.map((e) => e.toJson()).toList()));
    await prefs.setString(debtsKey, jsonEncode(debts.map((e) => e.toJson()).toList()));
  }

  static void addTransaction(Transaction tx) {
    transactions.add(tx);
    transactions.sort((a, b) => b.date.compareTo(a.date));
    saveData();
  }

  static double getAverageExpense() {
    int total = 0;
    int count = 0;
    for (var tx in transactions) {
      if (tx.type == 'expense' && tx.category != 'reconciliation' && tx.category != 'prive') {
        total += tx.amount;
        count++;
      }
    }
    return count > 0 ? total / count : 0.0;
  }

  static Map<String, int> getSummary() {
    int income = 0;
    int expense = 0;
    int prive = 0;

    for (var tx in transactions) {
      if (tx.type == 'income') {
        income += tx.amount;
      } else if (tx.type == 'expense') {
        if (tx.category == 'prive') {
          prive += tx.amount;
        } else {
          expense += tx.amount;
        }
      }
    }
    return {
      'income': income,
      'expense': expense,
      'profit': income - expense,
      'prive': prive,
    };
  }

  static String formatRp(int amount) {
    String s = amount.toString();
    String result = '';
    int count = 0;
    for (int i = s.length - 1; i >= 0; i--) {
      if (count > 0 && count % 3 == 0) {
        result = '.$result';
      }
      result = s[i] + result;
      count++;
    }
    return 'Rp $result';
  }
}
