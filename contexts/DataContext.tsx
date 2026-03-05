import React, { ReactNode, useEffect } from 'react';
import { create } from 'zustand';
import { mockInitialData, fetchInitialData } from '../utils/api';

type DataStoreType = typeof mockInitialData;
type DataStoreKey = keyof DataStoreType;

interface DataState {
    data: DataStoreType;
    loading: boolean;
    error: Error | null;
    version: number;
    fetchData: () => Promise<void>;
    updateData: (key: DataStoreKey, newData: any[]) => void;
    forceUpdate: () => void;
}

export const useDataStore = create<DataState>((set, get) => ({
    data: mockInitialData,
    loading: false,
    error: null,
    version: 0,
    fetchData: async () => {
        set({ loading: true, error: null });
        try {
            const data = await fetchInitialData();
            set({ data, loading: false });
        } catch (error: any) {
            set({ error, loading: false });
        }
    },
    updateData: (key: DataStoreKey, newData: any[]) => {
        set((state) => {
            const dataArray = state.data[key];
            if (Array.isArray(dataArray)) {
                dataArray.length = 0;
                Array.prototype.push.apply(dataArray, newData);
            } else {
                (state.data as any)[key] = newData[0];
            }
            return { data: state.data, version: state.version + 1 };
        });
    },
    forceUpdate: () => {
        set((state) => ({ version: state.version + 1 }));
    }
}));

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const fetchData = useDataStore((state) => state.fetchData);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return <>{children}</>;
};

export const useData = () => {
    const { data, updateData, forceUpdate, loading, error } = useDataStore();
    return { data, updateData, forceUpdate, loading, error };
};