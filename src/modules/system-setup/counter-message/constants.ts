export const COUNTER_MESSAGE_LOCATION = '/POS/CounterMessageSetup';
export const COUNTER_MESSAGE_CREATE = '/POS/CounterMessageCreate';
export const COUNTER_MESSAGE_EDIT = '/POS/CounterMessageEdit';

export const counterMessageEditPath = (id: number) => `${COUNTER_MESSAGE_EDIT}?id=${id}`;

export const COUNTER_MESSAGE_API = {
  list: '/POS/GetCounterMessageList',
  stats: '/POS/GetCounterMessageStats',
  details: '/POS/GetCounterMessageDetails',
  counters: '/POS/GetCountersByOutlet',
  create: '/POS/CreateCounterMessage',
  edit: '/POS/UpdateCounterMessage',
  toggleStatus: '/POS/ToggleCounterMessageStatus',
  remove: '/POS/DeleteCounterMessage',
};

export const COUNTER_MESSAGE_EXPORT_FILE = 'Counter_Message';

export const MESSAGE_MAX_LENGTH = 500;
export const MESSAGE_ROWS = 4;

export const ALL_BRANCHES = 0;
