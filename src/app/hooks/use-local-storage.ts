"use client";

import { useState, useEffect } from 'react';

function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const isClient = typeof window !== 'undefined';

  const [storedValue, setStoredValue] = useState<T>(() => {
    if (!isClient) {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (isClient) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (isClient) {
        const item = window.localStorage.getItem(key);
        if (item) {
            try {
                setStoredValue(JSON.parse(item));
            } catch (error) {
                console.error(error);
                // If parsing fails, fall back to initial value
                setStoredValue(initialValue);
            }
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, isClient]);

  return [storedValue, setValue];
}

export default useLocalStorage;
