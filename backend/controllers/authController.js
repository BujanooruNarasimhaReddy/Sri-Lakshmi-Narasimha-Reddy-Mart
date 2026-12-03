const bcrypt = require('bcryptjs');
const { generateToken } = require('../middleware/auth');

// Simple in-memory OTP cache for demo verification
const otpCache = new Map();

module.exports = (models) => {
  const { User, Customer, Employee } = models;

  return {
    async login(req, res) {
      try {
        const { username, password } = req.body;
        if (!username || !password) {
          return res.status(400).json({ success: false, message: 'Username/Email and password required.' });
        }

        const user = await User.findOne({
          where: {
            [models.sequelize.Sequelize.Op.or]: [
              { username },
              { email: username }
            ]
          }
        });

        if (!user) {
          return res.status(404).json({ success: false, message: 'User account not found.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(401).json({ success: false, message: 'Invalid credentials. Please check password.' });
        }

        // Fetch associated customer or employee details
        let customer = null;
        let employee = null;
        if (user.role === 'Customer') {
          customer = await Customer.findOne({ where: { userId: user.id } });
        } else {
          employee = await Employee.findOne({ where: { userId: user.id } });
        }

        const token = generateToken({
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
          fullName: user.fullName,
        });

        return res.json({
          success: true,
          message: 'Login successful',
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
            email: user.email,
            fullName: user.fullName,
            phone: user.phone,
          },
          customer,
          employee,
        });
      } catch (err) {
        console.error('Login error:', err);
        return res.status(500).json({ success: false, message: 'Server error during login', error: err.message });
      }
    },

    async demoLogin(req, res) {
      try {
        const { role } = req.body;
        const validRoles = [
          'Super Admin',
          'Store Owner',
          'Store Manager',
          'Billing Staff',
          'Cashier',
          'Inventory Manager',
          'Purchase Manager',
          'Accountant',
          'Delivery Staff',
          'Customer Support',
          'Customer'
        ];

        const targetRole = validRoles.includes(role) ? role : 'Customer';
        const user = await User.findOne({ where: { role: targetRole } });

        if (!user) {
          return res.status(404).json({ success: false, message: `No user found with role ${targetRole}` });
        }

        let customer = null;
        if (targetRole === 'Customer') {
          customer = await Customer.findOne();
        }

        const token = generateToken({
          id: user.id,
          username: user.username,
          role: user.role,
          email: user.email,
          fullName: user.fullName,
        });

        return res.json({
          success: true,
          message: `Logged in as ${targetRole} (Demo)`,
          token,
          user: {
            id: user.id,
            username: user.username,
            role: user.role,
            email: user.email,
            fullName: user.fullName,
            phone: user.phone,
          },
          customer,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async register(req, res) {
      try {
        const { username, email, password, fullName, phone, address, city, pincode } = req.body;
        if (!username || !email || !password || !fullName || !phone) {
          return res.status(400).json({ success: false, message: 'Please fill all required fields.' });
        }

        const existing = await User.findOne({
          where: {
            [models.sequelize.Sequelize.Op.or]: [{ username }, { email }]
          }
        });
        if (existing) {
          return res.status(409).json({ success: false, message: 'Username or email already in use.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
          username,
          email,
          password: hashedPassword,
          fullName,
          phone,
          role: 'Customer',
          status: 'active',
        });

        const newCustomer = await Customer.create({
          userId: newUser.id,
          name: fullName,
          phone,
          email,
          address: address || 'Hyderabad',
          city: city || 'Hyderabad',
          pincode: pincode || '500001',
          loyaltyPoints: 100, // Welcome 100 bonus loyalty points
          walletBalance: 50.00, // Welcome gift wallet money
          membershipTier: 'Standard',
        });

        const token = generateToken({
          id: newUser.id,
          username: newUser.username,
          role: newUser.role,
          email: newUser.email,
          fullName: newUser.fullName,
        });

        return res.status(201).json({
          success: true,
          message: 'Customer registration successful! 100 Welcome Loyalty Points added.',
          token,
          user: {
            id: newUser.id,
            username: newUser.username,
            role: newUser.role,
            email: newUser.email,
            fullName: newUser.fullName,
            phone: newUser.phone,
          },
          customer: newCustomer,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: 'Registration failed', error: err.message });
      }
    },

    async forgotPassword(req, res) {
      try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user) {
          return res.status(404).json({ success: false, message: 'No account registered with this email.' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpCache.set(email, { otp, expires: Date.now() + 10 * 60 * 1000 });

        return res.json({
          success: true,
          message: 'OTP has been generated and sent to your registered email / phone.',
          // Return OTP in response so users can effortlessly test forgot password immediately!
          demoOtp: otp,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async verifyOtp(req, res) {
      try {
        const { email, otp } = req.body;
        const cached = otpCache.get(email);
        if (!cached || cached.otp !== otp || Date.now() > cached.expires) {
          return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });
        }
        return res.json({ success: true, message: 'OTP verified successfully.' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async resetPassword(req, res) {
      try {
        const { email, otp, newPassword } = req.body;
        const cached = otpCache.get(email);
        if (!cached || cached.otp !== otp) {
          return res.status(400).json({ success: false, message: 'Invalid or expired verification session.' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
          return res.status(404).json({ success: false, message: 'User not found.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await user.update({ password: hashedPassword });
        otpCache.delete(email);

        return res.json({ success: true, message: 'Password has been reset successfully. You can now login.' });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getProfile(req, res) {
      try {
        const user = await User.findByPk(req.user.id, {
          attributes: { exclude: ['password'] }
        });
        let customer = null;
        let employee = null;
        if (user.role === 'Customer') {
          customer = await Customer.findOne({ where: { userId: user.id } });
        } else {
          employee = await Employee.findOne({ where: { userId: user.id } });
        }
        return res.json({ success: true, user, customer, employee });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
