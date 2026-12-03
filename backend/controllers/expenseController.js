module.exports = (models) => {
  const { Expense } = models;

  return {
    async getAllExpenses(req, res) {
      try {
        const expenses = await Expense.findAll({ order: [['date', 'DESC']] });
        let total = 0;
        expenses.forEach(e => total += Number(e.amount));
        return res.json({ success: true, count: expenses.length, totalExpense: total, expenses });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createExpense(req, res) {
      try {
        const { category, title, amount, paymentMode = 'BANK_TRANSFER', date, notes } = req.body;
        const newExpense = await Expense.create({
          category: category || 'MISC',
          title,
          amount: Number(amount) || 0,
          paymentMode,
          date: date || new Date().toISOString().split('T')[0],
          approvedBy: req.user ? req.user.fullName : 'Store Owner',
          notes,
        });
        return res.status(201).json({ success: true, expense: newExpense });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
