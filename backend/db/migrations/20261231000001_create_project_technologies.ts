import type { Knex } from 'knex'

// プロジェクトで使っている技術と、そのバージョン
export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable('project_technologies', (t) => {
    t.comment('プロジェクトで使っている技術')
    t.bigIncrements('id').comment('ID')
    t.bigInteger('project_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('projects')
      .comment('プロジェクト')
    // 大文字・小文字を区別しない(「PHP」と「php」を重複にし、並び順も混ざらないようにする)
    t.string('name', 50)
      .notNullable()
      .collate('utf8mb4_0900_as_ci')
      .comment('技術名(例: PHP)')
    t.string('version', 50).nullable().comment('バージョン(例: 8.3.36)。NULL は未設定')
    t.bigInteger('creater')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .comment('登録した人')
    t.datetime('created_at', { precision: 3 })
      .notNullable()
      .defaultTo(knex.fn.now(3))
      .comment('登録日時')
    t.bigInteger('updater')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('users')
      .comment('更新した人')
    t.datetime('updated_at', { precision: 3 }).nullable().comment('更新日時')
    t.unique(['project_id', 'name']) // 同じプロジェクトに同じ技術名は登録できない
  })
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('project_technologies')
}
