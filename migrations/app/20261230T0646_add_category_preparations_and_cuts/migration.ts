#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/364ea0240996bc7fbe45bc52f0aa0150405e93d33916fd0ffa2ebe1b99978534/contract';
import endContract from '../../snapshots/364ea0240996bc7fbe45bc52f0aa0150405e93d33916fd0ffa2ebe1b99978534/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/518682cf621fdb3e795dad571973023bc26d061999440501d6cc8fc9aa7f127f/contract';
import startContract from '../../snapshots/518682cf621fdb3e795dad571973023bc26d061999440501d6cc8fc9aa7f127f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropTable({ schema: 'public', table: 'ProductSpecification' }),
      this.addColumn({
        schema: 'public',
        table: 'ProductCategory',
        column: col('cuts', 'text[]', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/text@1', many: true },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'ProductCategory',
        column: col('preparations', 'text[]', {
          notNull: true,
          default: lit([]),
          codecRef: { codecId: 'pg/text@1', many: true },
        }),
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ProductCategory',
        constraint: 'ProductCategory_cuts_elem_not_null_b7c1fb3a',
        expression: sql`array_position("cuts", NULL) IS NULL`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'ProductCategory',
        constraint: 'ProductCategory_preparations_elem_not_null_a734a7a5',
        expression: sql`array_position("preparations", NULL) IS NULL`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
