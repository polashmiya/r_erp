import { create } from 'zustand';
import { pickUnit, toBusinessUnits, unitKey } from './business-units';
import { buildAccess } from './permissions';
import type { BusinessUnit, FeatureAccess, Me, MenuModuleDto, UserAccessScopeDto } from './types';

const UNIT_STORAGE_KEY = 'retail-erp.business-unit';

const storage = {
  read: () => sessionStorage.getItem(UNIT_STORAGE_KEY),
  write: (key: string) => sessionStorage.setItem(UNIT_STORAGE_KEY, key),
  clear: () => sessionStorage.removeItem(UNIT_STORAGE_KEY),
};

interface SessionInput {
  me: Me;
  menu: MenuModuleDto[];
  scopes: UserAccessScopeDto[];
}

interface SessionState {
  me: Me | null;
  menu: MenuModuleDto[];
  access: Record<string, FeatureAccess>;
  units: BusinessUnit[];
  unit: BusinessUnit | null;
  setSession: (input: SessionInput) => void;
  setMe: (me: Me) => void;
  setMenu: (menu: MenuModuleDto[]) => void;
  selectUnit: (unit: BusinessUnit) => void;
  clear: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  me: null,
  menu: [],
  access: {},
  units: [],
  unit: null,
  setSession: ({ me, menu, scopes }) => {
    const units = toBusinessUnits(scopes);
    const unit = pickUnit(units, storage.read(), unitKey(me.AccountID, me.BusinessUnitID));
    if (unit) storage.write(unit.key);
    set({ me, menu, access: buildAccess(menu), units, unit });
  },
  setMe: (me) => set({ me }),
  setMenu: (menu) => set({ menu, access: buildAccess(menu) }),
  selectUnit: (unit) => {
    storage.write(unit.key);
    set({ unit });
  },
  clear: () => {
    storage.clear();
    set({ me: null, menu: [], access: {}, units: [], unit: null });
  },
}));

export const isSignedIn = (state: SessionState) => state.me !== null;
