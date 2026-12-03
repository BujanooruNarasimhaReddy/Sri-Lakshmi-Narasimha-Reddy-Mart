module.exports = (models) => {
  const { Employee, Attendance } = models;

  return {
    async getAllEmployees(req, res) {
      try {
        const employees = await Employee.findAll({
          include: [{ model: Attendance, as: 'attendances', limit: 7, order: [['date', 'DESC']] }],
          order: [['id', 'ASC']]
        });
        return res.json({ success: true, count: employees.length, employees });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async createEmployee(req, res) {
      try {
        const { fullName, designation, department, phone, email, salary, shiftTiming, bankAccount, bankIfsc } = req.body;
        const code = `EMP-${Math.floor(100 + Math.random() * 900)}`;

        const emp = await Employee.create({
          employeeCode: code,
          fullName,
          designation,
          department: department || 'Retail Operations',
          phone,
          email,
          salary: salary || 22000,
          shiftTiming: shiftTiming || 'General (09:00 AM - 06:00 PM)',
          bankAccount: bankAccount || '••••••••1234',
          bankIfsc: bankIfsc || 'SBIN0001234',
          status: 'active',
          joiningDate: new Date().toISOString().split('T')[0],
        });

        return res.status(201).json({ success: true, message: 'Employee registered successfully', employee: emp });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async punchAttendance(req, res) {
      try {
        const { employeeId, status = 'PRESENT', checkIn, checkOut, notes } = req.body;
        const today = new Date().toISOString().split('T')[0];

        let att = await Attendance.findOne({ where: { employeeId, date: today } });
        if (att) {
          await att.update({ status, checkIn, checkOut, notes });
        } else {
          att = await Attendance.create({
            employeeId,
            date: today,
            status,
            checkIn: checkIn || '08:30:00',
            checkOut: checkOut || '17:30:00',
            notes,
          });
        }

        return res.json({ success: true, message: 'Attendance punched successfully', attendance: att });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    },

    async getAttendanceSummary(req, res) {
      try {
        const today = new Date().toISOString().split('T')[0];
        const records = await Attendance.findAll({
          where: { date: today },
          include: [{ model: Employee, as: 'employee' }]
        });

        const totalStaff = await Employee.count({ where: { status: 'active' } });
        const presentCount = records.filter(r => r.status === 'PRESENT').length;

        return res.json({
          success: true,
          date: today,
          totalStaff,
          presentCount,
          absentCount: Math.max(0, totalStaff - presentCount),
          records,
        });
      } catch (err) {
        return res.status(500).json({ success: false, message: err.message });
      }
    }
  };
};
