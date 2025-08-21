import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

export async function seedDatabase() {
  const batch = writeBatch(db);

  try {
    console.log('Seeding database...');

    // Seed Units
    const units = [
      { id: 'unit-1', name: 'Headquarters', code: 'HQ', isActive: true },
      { id: 'unit-2', name: 'Branch Office', code: 'BO', isActive: true },
    ];

    for (const unit of units) {
      batch.set(doc(db, 'units', unit.id), unit);
    }

    // Seed Departments
    const departments = [
      { id: 'dept-1', name: 'Human Resources', code: 'HR', isActive: true },
      { id: 'dept-2', name: 'Information Technology', code: 'IT', isActive: true },
      { id: 'dept-3', name: 'Finance', code: 'FIN', isActive: true },
    ];

    for (const dept of departments) {
      batch.set(doc(db, 'departments', dept.id), dept);
    }

    // Seed Leave Types
    const leaveTypes = [
      { id: 'leave-casual', name: 'Casual Leave', code: 'CL', annualQuota: 12 },
      { id: 'leave-sick', name: 'Sick Leave', code: 'SL', annualQuota: 7 },
    ];

    for (const leaveType of leaveTypes) {
      batch.set(doc(db, 'leaveTypes', leaveType.id), leaveType);
    }

    // Seed Profiles
    const now = new Date().toISOString();
    const profiles = [
      {
        uid: 'admin-user',
        email: 'admin@company.com',
        fullName: 'System Administrator',
        phone: '+1234567890',
        unitId: 'unit-1',
        departmentId: 'dept-2',
        designation: 'System Administrator',
        joinDate: '2023-01-01',
        role: 'admin',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        uid: 'employee-1',
        email: 'employee@company.com',
        fullName: 'John Doe',
        phone: '+1234567891',
        unitId: 'unit-1',
        departmentId: 'dept-2',
        designation: 'Software Engineer',
        joinDate: '2023-06-15',
        role: 'employee',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        uid: 'employee-2',
        email: 'jane.smith@company.com',
        fullName: 'Jane Smith',
        phone: '+1234567892',
        unitId: 'unit-2',
        departmentId: 'dept-1',
        designation: 'HR Manager',
        joinDate: '2023-03-10',
        role: 'employee',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        uid: 'employee-3',
        email: 'mike.johnson@company.com',
        fullName: 'Mike Johnson',
        phone: '+1234567893',
        unitId: 'unit-1',
        departmentId: 'dept-3',
        designation: 'Financial Analyst',
        joinDate: '2023-08-01',
        role: 'employee',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        uid: 'employee-4',
        email: 'sarah.wilson@company.com',
        fullName: 'Sarah Wilson',
        phone: '+1234567894',
        unitId: 'unit-2',
        departmentId: 'dept-2',
        designation: 'Frontend Developer',
        joinDate: '2023-09-15',
        role: 'employee',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const profile of profiles) {
      batch.set(doc(db, 'profiles', profile.uid), profile);
    }

    // Seed Leave Balances for all employees
    const currentYear = new Date().getFullYear();
    for (const profile of profiles) {
      for (const leaveType of leaveTypes) {
        batch.set(doc(db, 'leaveBalances', profile.uid, leaveType.id), {
          year: currentYear,
          balance: leaveType.annualQuota,
          consumed: 0,
        });
      }
    }

    // Seed Announcements
    const announcements = [
      {
        id: 'ann-1',
        title: 'Welcome to Suchirs Connect!',
        body: 'We are excited to launch our new employee management system. This platform will help you manage attendance, leaves, and stay updated with company announcements.',
        attachments: [],
        target: {},
        createdBy: 'admin-user',
        createdAt: now,
      },
      {
        id: 'ann-2',
        title: 'New Leave Policy Updates',
        body: 'Please note that the new leave policy is now in effect. All employees are requested to review the updated guidelines in the HR portal.',
        attachments: [],
        target: { role: 'employee' },
        createdBy: 'admin-user',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
      },
      {
        id: 'ann-3',
        title: 'IT Department Meeting',
        body: 'All IT department staff are invited to the monthly team meeting on Friday at 2:00 PM in Conference Room A.',
        attachments: [],
        target: { unitIds: ['unit-1'], departmentId: 'dept-2' },
        createdBy: 'admin-user',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
      },
    ];

    for (const announcement of announcements) {
      batch.set(doc(db, 'announcements', announcement.id), announcement);
    }

    // Commit all changes
    await batch.commit();

    console.log('Database seeded successfully!');
    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}