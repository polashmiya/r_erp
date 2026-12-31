import { createContext, useContext } from 'react';

export const FormChecksContext = createContext(true);

export const useFormChecks = () => useContext(FormChecksContext);
