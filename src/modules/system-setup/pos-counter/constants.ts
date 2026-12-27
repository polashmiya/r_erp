export const POS_COUNTER_LOCATION = '/POS/CounterSetup';
export const POS_COUNTER_CREATE = '/POS/CounterCreate';
export const POS_COUNTER_EDIT = '/POS/CounterEdit';
export const POS_COUNTER_VIEW = '/POS/CounterView';

export const counterEditPath = (id: number) => `${POS_COUNTER_EDIT}?id=${id}`;
export const counterViewPath = (id: number) => `${POS_COUNTER_VIEW}?id=${id}`;
export const counterCopyPath = (id: number) => `${POS_COUNTER_CREATE}?copyFrom=${id}`;

export const POS_COUNTER_API = {
  list: '/POS/GetPosCounterList',
  stats: '/POS/GetPosCounterStats',
  details: '/POS/GetPosCounterById',
  nextCode: '/POS/GetNextCounterCode',
  options: '/POS/GetPosCounterDDL',
  messages: '/POS/GetCounterMessageDDL',
  assignableUsers: '/POS/GetAssignableCounterUsers',
  create: '/POS/CreatePosCounter',
  edit: '/POS/EditPosCounter',
  toggleStatus: '/POS/TogglePosCounterStatus',
  assignUsers: '/POS/AssignPosCounterUsers',
};

export const POS_COUNTER_EXPORT_FILE = 'POS_Counter';

export const COUNTER_NAME_MAX = 50;
export const COUNTER_LOCATION_TYPE = 2;
