'use client';

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, setDoc, orderBy, where, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Announcement } from '../types';

export function useAnnouncements(userUnitId?: string, userRole?: string) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [readReceipts, setReadReceipts] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q,
      (snapshot) => {
        const announcementsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Announcement[];
        
        // Filter announcements based on user's unit and role
        const filteredAnnouncements = announcementsData.filter(announcement => {
          const { target } = announcement;
          
          // If no targeting, show to everyone
          if (!target.unitIds && !target.role) return true;
          
          // Check role targeting
          if (target.role && target.role !== userRole) return false;
          
          // Check unit targeting
          if (target.unitIds && userUnitId && !target.unitIds.includes(userUnitId)) return false;
          
          return true;
        });
        
        setAnnouncements(filteredAnnouncements);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching announcements:', err);
        setError('Failed to fetch announcements');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userUnitId, userRole]);

  const createAnnouncement = async (announcementData: {
    title: string;
    body: string;
    attachments?: string[];
    target: {
      unitIds?: string[];
      role?: 'admin' | 'employee';
    };
    createdBy: string;
  }) => {
    try {
      const now = new Date().toISOString();

      const announcement: Omit<Announcement, 'id'> = {
        title: announcementData.title,
        body: announcementData.body,
        attachments: announcementData.attachments || [],
        target: announcementData.target,
        createdBy: announcementData.createdBy,
        createdAt: now,
      };

      await setDoc(doc(collection(db, 'announcements')), announcement);
    } catch (err) {
      console.error('Error creating announcement:', err);
      throw new Error('Failed to create announcement');
    }
  };

  const markAsRead = async (announcementId: string, uid: string) => {
    try {
      await setDoc(doc(db, 'announcementReads', announcementId, uid), {
        readAt: new Date().toISOString(),
      });
      
      setReadReceipts(prev => ({ ...prev, [announcementId]: true }));
    } catch (err) {
      console.error('Error marking announcement as read:', err);
      throw new Error('Failed to mark as read');
    }
  };

  const fetchReadReceipts = async (uid: string) => {
    try {
      const receipts: Record<string, boolean> = {};
      
      for (const announcement of announcements) {
        const readDoc = await getDocs(
          query(collection(db, 'announcementReads', announcement.id, uid))
        );
        receipts[announcement.id] = !readDoc.empty;
      }
      
      setReadReceipts(receipts);
    } catch (err) {
      console.error('Error fetching read receipts:', err);
    }
  };

  return {
    announcements,
    readReceipts,
    loading,
    error,
    createAnnouncement,
    markAsRead,
    fetchReadReceipts,
  };
}