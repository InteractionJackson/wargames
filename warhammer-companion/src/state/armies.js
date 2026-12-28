import { createContext, useContext } from 'react';

export const ArmiesContext = createContext(null);
export const useArmies = () => useContext(ArmiesContext);
