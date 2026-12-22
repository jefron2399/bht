import * as migration_20261222_203151_init from './20261222_203151_init';

export const migrations = [
  {
    up: migration_20261222_203151_init.up,
    down: migration_20261222_203151_init.down,
    name: '20261222_203151_init'
  },
];
