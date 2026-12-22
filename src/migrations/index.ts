import * as migration_20261222_203151_init from './20261222_203151_init';
import * as migration_20261222_205003_dynamic_categories from './20261222_205003_dynamic_categories';

export const migrations = [
  {
    up: migration_20261222_203151_init.up,
    down: migration_20261222_203151_init.down,
    name: '20261222_203151_init',
  },
  {
    up: migration_20261222_205003_dynamic_categories.up,
    down: migration_20261222_205003_dynamic_categories.down,
    name: '20261222_205003_dynamic_categories'
  },
];
