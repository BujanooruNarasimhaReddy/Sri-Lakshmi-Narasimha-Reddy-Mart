const { Op } = require('sequelize');

module.exports = (models) => {
  const { Customer, Order, Invoice } = models;

  return {
    async getAllCustomers(req, res) {
      try {
        const { search } = req.query;
        const whereClause = {};
        if (search) {
          whereClause[Op.or] = [
            { name: { [Op.like]: `%${search}%` } },
            { phone: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
          ];
        }

        const customers = await Customer.findAll({
          where: whereClause,
          include: [{ model: Order, as: 'orders', limit: 5, order: [['createdAt', 'DESC']] }],
          order: [['loyaltyPoints', 'DESC']]
        });
        return res.json({ success: true, count: customers.length, customers });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getCustomerByPhone(req, res) {
      try {
        const { phone } = req.params;
        const customer = await Customer.findOne({
          where: { phone },
          include: [{ model: Order, as: 'orders', limit: 10, order: [['createdAt', 'DESC']] }]
        });
        if (!customer) {
          return res.status(404).json({ success: false, message: 'Customer not found.' });
        }
        return res.json({ success: true, customer });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async updateWallet(req, res) {
      try {
        const { amount, action = 'CREDIT' } = req.body; // CREDIT or DEBIT
        const customer = await Customer.findByPk(req.params.id);
        if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });

        const current = Number(customer.walletBalance);
        const change = Number(amount);
        const newBal = action === 'CREDIT' ? current + change : Math.max(0, current - change);

        await customer.update({ walletBalance: newBal });
        return res.json({ success: true, message: `Wallet updated to ₹${newBal}`, customer });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async updateCreditLedger(req, res) {
      try {
        const { amount, action = 'BORROW' } = req.body; // BORROW or SETTLE
        const customer = await Customer.findByPk(req.params.id);
        if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });

        const current = Number(customer.creditBalance);
        const delta = Number(amount);
        const newCredit = action === 'BORROW' ? current + delta : Math.max(0, current - delta);

        await customer.update({ creditBalance: newCredit });
        return res.json({ success: true, message: `Credit balance updated to ₹${newCredit}`, customer });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
