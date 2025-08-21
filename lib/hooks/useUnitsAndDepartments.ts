'use client';

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Unit, Department } from '../types';

export function useUnitsAndDepartments() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch units
    const unitsQuery = query(collection(db, 'units'));
    const unsubscribeUnits = onSnapshot(unitsQuery,
      (snapshot) => {
        const unitsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Unit[];
        setUnits(unitsData);
      },
      (err) => {
        console.error('Error fetching units:', err);
        setError('Failed to fetch units');
      }
    );

    // Fetch departments
    const departmentsQuery = query(collection(db, 'departments'));
    const unsubscribeDepartments = onSnapshot(departmentsQuery,
      (snapshot) => {
        const departmentsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Department[];
        setDepartments(departmentsData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching departments:', err);
        setError('Failed to fetch departments');
        setLoading(false);
      }
    );

    return () => {
      unsubscribeUnits();
      unsubscribeDepartments();
    };
  }, []);

  const createUnit = async (unitData: Omit<Unit, 'id'>) => {
    try {
      await setDoc(doc(collection(db, 'units')), unitData);
    } catch (err) {
      console.error('Error creating unit:', err);
      throw new Error('Failed to create unit');
    }
  };

  const updateUnit = async (id: string, updates: Partial<Unit>) => {
    try {
      await updateDoc(doc(db, 'units', id), updates);
    } catch (err) {
      console.error('Error updating unit:', err);
      throw new Error('Failed to update unit');
    }
  };

  const deleteUnit = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'units', id));
    } catch (err) {
      console.error('Error deleting unit:', err);
      throw new Error('Failed to delete unit');
    }
  };

  const createDepartment = async (departmentData: Omit<Department, 'id'>) => {
    try {
      await setDoc(doc(collection(db, 'departments')), departmentData);
    } catch (err) {
      console.error('Error creating department:', err);
      throw new Error('Failed to create department');
    }
  };

  const updateDepartment = async (id: string, updates: Partial<Department>) => {
    try {
      await updateDoc(doc(db, 'departments', id), updates);
    } catch (err) {
      console.error('Error updating department:', err);
      throw new Error('Failed to update department');
    }
  };

  const deleteDepartment = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'departments', id));
    } catch (err) {
      console.error('Error deleting department:', err);
      throw new Error('Failed to delete department');
    }
  };

  return {
    units,
    departments,
    loading,
    error,
    createUnit,
    updateUnit,
    deleteUnit,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
}