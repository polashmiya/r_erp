import { createContext, useContext, type ReactNode } from 'react';

export const PhoneFormContext = createContext(false);

export const usePhoneForm = () => useContext(PhoneFormContext);

export const JoinedContext = createContext(false);

export const useJoined = () => useContext(JoinedContext);

export const FieldLabelContext = createContext<ReactNode>(undefined);

export const useFieldLabel = () => useContext(FieldLabelContext);
