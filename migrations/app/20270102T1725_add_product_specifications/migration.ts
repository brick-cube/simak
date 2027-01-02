#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/364ea0240996bc7fbe45bc52f0aa0150405e93d33916fd0ffa2ebe1b99978534/contract';
import startContract from '../../snapshots/364ea0240996bc7fbe45bc52f0aa0150405e93d33916fd0ffa2ebe1b99978534/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/56de48ca347bd49079e8afd4ddb8b1d3cb67f3cd305008b1cdee273961879aa3/contract';
import endContract from '../../snapshots/56de48ca347bd49079e8afd4ddb8b1d3cb67f3cd305008b1cdee273961879aa3/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('arabicName', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('cansPerCase', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('cut', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('drainedWeight', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('netWeight', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('origin', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('packingMedium', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Product',
        column: col('species', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
