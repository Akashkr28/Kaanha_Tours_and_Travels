import { createContext, useContext, useEffect, useState } from 'react';
import { getConfig } from '../api/client.js';

const ConfigContext = createContext({ companyName: 'Trip Billing' });

export function ConfigProvider({ children }) {
  const [companyName, setCompanyName] = useState('Trip Billing');

  useEffect(() => {
    getConfig()
      .then((res) => setCompanyName(res.companyName))
      .catch(() => {});
  }, []);

  return <ConfigContext.Provider value={{ companyName }}>{children}</ConfigContext.Provider>;
}

export const useConfig = () => useContext(ConfigContext);
