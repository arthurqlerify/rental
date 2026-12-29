import path from 'path';
import { fileURLToPath } from 'url';
import { jest } from '@jest/globals';
import { loadFeature, defineFeature } from 'jest-cucumber';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const feature = loadFeature(path.resolve(__dirname, 'store-renovation-records-given-sqlite-and-memory-storage.feature'));

// These collection names have a space, which SQLite only accepts in a table name when it is quoted.
const RECORDS = [
  {
    collection: 'Renovation Case',
    saved: { id: 'case-1', apartmentId: 'apartment-1', scopeNotes: "Repaint the tenant's room" },
    change: { selectedLevel: 'better' },
  },
  {
    collection: 'Renovation Report',
    saved: { id: 'report-1', apartmentId: 'apartment-1', damageSeverity: 'low' },
    change: { damageSeverity: 'high' },
  },
  {
    collection: 'Work Order',
    saved: { id: 'work-order-1', apartmentId: 'apartment-1', scopeSummary: 'Repaint' },
    change: { crewName: 'Crew A' },
  },
];

// The storage is chosen from the settings when its module loads, so the modules are loaded again for each one.
const openStorage = async (type, uri) => {
  jest.resetModules();
  process.env.DB_TYPE = type;
  process.env.DB_URI = uri;
  const { default: config } = await import('../src/config/index.js');
  expect(config.db).toEqual({ type, uri });
  return (await import('../src/infrastructure/db/index.js')).default;
};

defineFeature(feature, test => {
  let storages;

  test(
    'Given an empty SQLite storage and an empty memory storage, When a renovation case, a renovation report and a work order are saved in each and then changed, Then each storage finds every record by its id and lists it once, with the change in it.',
    ({ given, when, then }) => {
      given('an empty SQLite storage and an empty memory storage', async () => {
        storages = [
          { type: 'sqlite', db: await openStorage('sqlite', ':memory:') },
          { type: 'memory', db: await openStorage('memory', '') },
        ];

        for (const { type, db } of storages) {
          for (const { collection } of RECORDS) {
            expect({ type, collection, listed: await db.findAll(collection) }).toEqual({ type, collection, listed: [] });
          }
        }
      });

      when('a renovation case, a renovation report and a work order are saved in each and then changed', async () => {
        for (const { db } of storages) {
          for (const { collection, saved, change } of RECORDS) {
            await db.insert(collection, { ...saved });
            await db.update(collection, saved.id, change);
          }
        }
      });

      then('each storage finds every record by its id and lists it once, with the change in it.', async () => {
        for (const { type, db } of storages) {
          for (const { collection, saved, change } of RECORDS) {
            const expected = { ...saved, ...change };
            const found = await db.findById(collection, saved.id);
            const listed = await db.findAll(collection);
            expect({ type, collection, found, listed }).toEqual({ type, collection, found: expected, listed: [expected] });
          }
        }
      });
    }
  );
});
