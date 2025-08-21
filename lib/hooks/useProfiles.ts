'use client';

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, setDoc, updateDoc, deleteDoc, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Profile } from '../types';

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'profiles'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const profilesData = snapshot.docs.map(doc => ({
          ...doc.data(),
          uid: doc.id,
        })) as Profile[];
        
        setProfiles(profilesData);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching profiles:', err);
        setError('Failed to fetch profiles');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const createProfile = async (profileData: Omit<Profile, 'uid' | 'createdAt' | 'updatedAt'> & { uid: string }) => {
    try {
      const now = new Date().toISOString();
      await setDoc(doc(db, 'profiles', profileData.uid), {
        ...profileData,
        createdAt: now,
        updatedAt: now,
      });
    } catch (err) {
      console.error('Error creating profile:', err);
      throw new Error('Failed to create profile');
    }
  };

  const updateProfile = async (uid: string, updates: Partial<Profile>) => {
    try {
      await updateDoc(doc(db, 'profiles', uid), {
        ...updates,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      console.error('Error updating profile:', err);
      throw new Error('Failed to update profile');
    }
  };

  const deleteProfile = async (uid: string) => {
    try {
      await deleteDoc(doc(db, 'profiles', uid));
    } catch (err) {
      console.error('Error deleting profile:', err);
      throw new Error('Failed to delete profile');
    }
  };

  const getProfilesByUnit = async (unitId: string): Promise<Profile[]> => {
    try {
      const q = query(collection(db, 'profiles'), where('unitId', '==', unitId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id })) as Profile[];
    } catch (err) {
      console.error('Error fetching profiles by unit:', err);
      throw new Error('Failed to fetch profiles by unit');
    }
  };

  return {
    profiles,
    loading,
    error,
    createProfile,
    updateProfile,
    deleteProfile,
    getProfilesByUnit,
  };
}