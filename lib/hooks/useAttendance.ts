'use client';

import { useState, useEffect } from 'react';
import { doc, setDoc, updateDoc, getDoc, collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { AttendanceRecord } from '../types';
import { getTodayKey, getDateKey } from '../utils/dates';

export function useAttendance(uid?: string) {
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    const todayKey = getTodayKey();
    const docRef = doc(db, 'attendance', uid, 'days', todayKey);
    
    const unsubscribe = onSnapshot(docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setTodayAttendance({ date: todayKey, ...snapshot.data() } as AttendanceRecord);
        } else {
          setTodayAttendance({ date: todayKey });
        }
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching attendance:', err);
        setError('Failed to fetch attendance');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [uid]);

  const punchIn = async (location?: { lat: number; lng: number }) => {
    if (!uid) throw new Error('User not authenticated');

    try {
      const todayKey = getTodayKey();
      const now = new Date().toISOString();
      
      const attendanceData: Partial<AttendanceRecord> = {
        firstPunchAt: now,
        ...(location && { geo: location }),
      };

      await setDoc(doc(db, 'attendance', uid, 'days', todayKey), attendanceData, { merge: true });
    } catch (err) {
      console.error('Error punching in:', err);
      throw new Error('Failed to punch in');
    }
  };

  const punchOut = async (location?: { lat: number; lng: number }) => {
    if (!uid) throw new Error('User not authenticated');

    try {
      const todayKey = getTodayKey();
      const now = new Date().toISOString();
      
      const attendanceData: Partial<AttendanceRecord> = {
        lastPunchAt: now,
        ...(location && { geo: location }),
      };

      await updateDoc(doc(db, 'attendance', uid, 'days', todayKey), attendanceData);
    } catch (err) {
      console.error('Error punching out:', err);
      throw new Error('Failed to punch out');
    }
  };

  const getAttendanceRecord = async (userId: string, date: Date): Promise<AttendanceRecord | null> => {
    try {
      const dateKey = getDateKey(date);
      const docRef = doc(db, 'attendance', userId, 'days', dateKey);
      const snapshot = await getDoc(docRef);
      
      if (snapshot.exists()) {
        return { date: dateKey, ...snapshot.data() } as AttendanceRecord;
      }
      
      return null;
    } catch (err) {
      console.error('Error fetching attendance record:', err);
      throw new Error('Failed to fetch attendance record');
    }
  };

  const overrideAttendance = async (
    userId: string, 
    date: Date, 
    overrideData: Partial<AttendanceRecord>, 
    reason: string,
    adminUid: string
  ) => {
    try {
      const dateKey = getDateKey(date);
      const now = new Date().toISOString();
      
      const attendanceData: Partial<AttendanceRecord> = {
        ...overrideData,
        override: {
          by: adminUid,
          reason,
          at: now,
        },
      };

      await setDoc(doc(db, 'attendance', userId, 'days', dateKey), attendanceData, { merge: true });
      
      // Log the override action
      await setDoc(doc(collection(db, 'auditLogs')), {
        actorUid: adminUid,
        action: 'attendance_override',
        entity: 'attendance',
        entityId: `${userId}/${dateKey}`,
        after: attendanceData,
        at: now,
      });
    } catch (err) {
      console.error('Error overriding attendance:', err);
      throw new Error('Failed to override attendance');
    }
  };

  const isPunchedIn = todayAttendance?.firstPunchAt && !todayAttendance?.lastPunchAt;
  const isPunchedOut = todayAttendance?.firstPunchAt && todayAttendance?.lastPunchAt;
  const hasNotPunched = !todayAttendance?.firstPunchAt;

  return {
    todayAttendance,
    loading,
    error,
    punchIn,
    punchOut,
    getAttendanceRecord,
    overrideAttendance,
    isPunchedIn,
    isPunchedOut,
    hasNotPunched,
  };
}