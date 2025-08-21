'use client';

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, setDoc, updateDoc, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Leave, LeaveType, LeaveBalance } from '../types';
import { calculateBusinessDays } from '../utils/dates';

export function useLeaves(uid?: string) {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<Record<string, LeaveBalance>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch leave types
  useEffect(() => {
    const q = query(collection(db, 'leaveTypes'));
    
    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const typesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as LeaveType[];
        
        setLeaveTypes(typesData);
      },
      (err) => {
        console.error('Error fetching leave types:', err);
        setError('Failed to fetch leave types');
      }
    );

    return unsubscribe;
  }, []);

  // Fetch user leaves
  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'leaves'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const leavesData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Leave[];
        
        setLeaves(leavesData);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching leaves:', err);
        setError('Failed to fetch leaves');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid]);

  // Fetch user leave balances
  useEffect(() => {
    if (!uid) return;

    const fetchBalances = async () => {
      try {
        const currentYear = new Date().getFullYear();
        const balances: Record<string, LeaveBalance> = {};
        
        for (const leaveType of leaveTypes) {
          const balanceDoc = await getDocs(
            query(collection(db, 'leaveBalances', uid, leaveType.id))
          );
          
          if (!balanceDoc.empty) {
            const balanceData = balanceDoc.docs[0].data() as LeaveBalance;
            balances[leaveType.id] = balanceData;
          } else {
            // Initialize balance for new user/year
            balances[leaveType.id] = {
              year: currentYear,
              balance: leaveType.annualQuota,
              consumed: 0,
            };
          }
        }
        
        setLeaveBalances(balances);
      } catch (err) {
        console.error('Error fetching leave balances:', err);
      }
    };

    if (leaveTypes.length > 0 && uid) {
      fetchBalances();
    }
  }, [uid, leaveTypes]);

  const createLeaveRequest = async (leaveData: {
    typeId: string;
    startDate: string;
    endDate: string;
    reason: string;
  }) => {
    if (!uid) throw new Error('User not authenticated');

    try {
      const days = calculateBusinessDays(leaveData.startDate, leaveData.endDate);
      const now = new Date().toISOString();

      const leave: Omit<Leave, 'id'> = {
        uid,
        typeId: leaveData.typeId,
        startDate: leaveData.startDate,
        endDate: leaveData.endDate,
        days,
        reason: leaveData.reason,
        status: 'pending',
        createdAt: now,
      };

      await setDoc(doc(collection(db, 'leaves')), leave);
    } catch (err) {
      console.error('Error creating leave request:', err);
      throw new Error('Failed to create leave request');
    }
  };

  const approveLeave = async (leaveId: string, adminUid: string) => {
    try {
      const now = new Date().toISOString();
      
      // Get the leave to update balance
      const leave = leaves.find(l => l.id === leaveId);
      if (!leave) throw new Error('Leave not found');

      // Update leave status
      await updateDoc(doc(db, 'leaves', leaveId), {
        status: 'approved',
        approverId: adminUid,
        decidedAt: now,
      });

      // Update leave balance
      const currentBalance = leaveBalances[leave.typeId];
      if (currentBalance) {
        await setDoc(doc(db, 'leaveBalances', leave.uid, leave.typeId), {
          ...currentBalance,
          balance: currentBalance.balance - leave.days,
          consumed: currentBalance.consumed + leave.days,
        });
      }

      // Log the approval
      await setDoc(doc(collection(db, 'auditLogs')), {
        actorUid: adminUid,
        action: 'leave_approved',
        entity: 'leave',
        entityId: leaveId,
        at: now,
      });
    } catch (err) {
      console.error('Error approving leave:', err);
      throw new Error('Failed to approve leave');
    }
  };

  const rejectLeave = async (leaveId: string, adminUid: string) => {
    try {
      const now = new Date().toISOString();

      await updateDoc(doc(db, 'leaves', leaveId), {
        status: 'rejected',
        approverId: adminUid,
        decidedAt: now,
      });

      // Log the rejection
      await setDoc(doc(collection(db, 'auditLogs')), {
        actorUid: adminUid,
        action: 'leave_rejected',
        entity: 'leave',
        entityId: leaveId,
        at: now,
      });
    } catch (err) {
      console.error('Error rejecting leave:', err);
      throw new Error('Failed to reject leave');
    }
  };

  const getAllLeaves = async (): Promise<Leave[]> => {
    try {
      const q = query(collection(db, 'leaves'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Leave[];
    } catch (err) {
      console.error('Error fetching all leaves:', err);
      throw new Error('Failed to fetch all leaves');
    }
  };

  return {
    leaves,
    leaveTypes,
    leaveBalances,
    loading,
    error,
    createLeaveRequest,
    approveLeave,
    rejectLeave,
    getAllLeaves,
  };
}