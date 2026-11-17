import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

interface MapsConfigContextType {
  mapsApiKey: string;
  mapsReady: boolean;
}

const MapsConfigContext = createContext<MapsConfigContextType>({
  mapsApiKey: '',
  mapsReady: false,
});

export const MapsConfigProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mapsApiKey, setMapsApiKey] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || ''
  );
  const [mapsReady, setMapsReady] = useState<boolean>(() => Boolean(import.meta.env.VITE_GOOGLE_MAPS_API_KEY));

  useEffect(() => {
    if (mapsApiKey && mapsApiKey !== 'MY_GOOGLE_MAPS_API_KEY') {
      setMapsReady(true);
      return;
    }
    let active = true;
    fetch('/api/maps/config')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.mapsKey) {
          setMapsApiKey(data.mapsKey);
        }
        setMapsReady(true);
      })
      .catch(() => {
        if (active) setMapsReady(true);
      });
    return () => {
      active = false;
    };
  }, [mapsApiKey]);

  return (
    <MapsConfigContext.Provider value={{ mapsApiKey, mapsReady }}>
      {children}
    </MapsConfigContext.Provider>
  );
};

export const useMapsConfig = () => useContext(MapsConfigContext);
