import {defineConfig} from 'cf/config';

export default defineConfig({
  worker: {
    name: 'sleeve',
    compatibilityDate: '2026-12-20',
    domains: ['sleeve.ufraan.dev'],
    workersDev: false,
  },
});
