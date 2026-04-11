import { v4 as uuid4 } from 'uuid';

export const getProcessId = (prefix?: string) => {
  return prefix ? prefix + '-' + uuid4() : uuid4();
};
