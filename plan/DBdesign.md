# DB設計

## `users`（ユーザ管理）

- nameでユニーク制約

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `name` | varchar(50) |  |  | ✓ |  |  |
| `password` | varchar(255) |  |  | ✓ |  |  |
| `role` | int |  |  | ✓ |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |
| `deleted_at` | datetime(3) |  |  |  |  |  |
| `failed_login_count` | int unsigned |  |  | ✓ |  | ※ログインに続けて失敗した回数(初期値0。成功・ロックで0に戻す) |
| `locked_until` | datetime(3) |  |  |  |  | ※この日時までログインできない(NULL ならロックしていない) |
| `avatar_updated_at` | datetime(3) |  |  |  |  | ※アイコン画像を設定した日時(NULL なら画像なし。画像の URL に付けてキャッシュを切り替える) |

## `user_avatars`（ユーザーのアイコン画像）

- テーブル・列にDBのコメントあり
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `user_id` | bigint unsigned | ✓ | `users.id` | ✓ |  |  |
| `content_type` | varchar(30) |  |  | ✓ |  |  |
| `data` | mediumblob |  |  | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

> ※画像は users とは別のテーブルに持つ(一覧などで users を読むときに画像のデータまで読まないように)

## `projects`（プロジェクト管理）

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `name` | varchar(50) |  |  | ✓ |  |  |
| `detail` | text |  |  | ✓ |  |  |
| `deadline` | datetime(3) |  |  | ✓ |  |  |
| `phase` | varchar(20) |  |  | ✓ |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |
| `deleted_at` | datetime(3) |  |  |  |  |  |

## `project_member`（プロジェクトメンバー）

- project_idとuser_idで複合主キー
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `project_id` | bigint unsigned | ✓ | `projects.id` | ✓ |  |  |
| `user_id` | bigint unsigned | ✓ | `users.id` | ✓ |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

## `tasks`（タスク管理）

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `title` | varchar(50) |  |  | ✓ |  |  |
| `detail` | text |  |  | ✓ |  |  |
| `status` | varchar(20) |  |  | ✓ |  |  |
| `screen_id` | bigint unsigned |  | `screens.id` |  |  |  |
| `list_id` | bigint unsigned |  | `board_lists.id` |  |  |  |
| `deadline` | datetime(3) |  |  | ✓ |  |  |
| `modified` | text |  |  |  |  |  |
| `reason` | text |  |  |  |  |  |
| `git` | varchar(255) |  |  |  |  |  |
| `memo` | text |  |  |  |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |
| `deleted_at` | datetime(3) |  |  |  |  |  |
| `deadline_alert_level` | tinyint unsigned |  |  | ✓ |  | ※期限の通知で最後に知らせた色(0:なし・緑 / 1:黄色 / 2:赤。初期値0) |

## `task_assignees`（タスクの担当者）

- task_idとuser_idで複合主キー
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `task_id` | bigint unsigned | ✓ | `tasks.id` | ✓ |  |  |
| `user_id` | bigint unsigned | ✓ | `users.id` | ✓ |  |  |

## `board_lists`（ボードのリスト）

- project_idとnameで複合ユニーク制約
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `name` | varchar(50) |  |  | ✓ |  |  |
| `status` | varchar(20) |  |  |  |  |  |
| `position` | int |  |  | ✓ |  |  |
| `color` | varchar(7) |  |  | ✓ |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |

## `tags`（タグ）

- nameでユニーク制約
- マイグレーションで8つ登録
- テーブル・列にDBのコメントあり

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `name` | varchar(20) |  |  | ✓ |  |  |
| `description` | varchar(255) |  |  | ✓ |  |  |
| `color` | varchar(7) |  |  | ✓ |  |  |
| `text_color` | varchar(7) |  |  | ✓ |  |  |
| `position` | int |  |  | ✓ |  |  |

## `task_tags`（タスクに付けたタグ）

- task_idとtag_idで複合主キー
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `task_id` | bigint unsigned | ✓ | `tasks.id` | ✓ |  |  |
| `tag_id` | bigint unsigned | ✓ | `tags.id` | ✓ |  |  |

## タグの種類

- tags.description に意味を入れている

| タグ | 意味 |
| --- | --- |
| バグ | 想定と異なる動作・不具合 |
| 修正 | 既存機能の修正・変更 |
| 要望 | ユーザーからの機能追加・改善要望 |
| 改善 | 既存機能の使いやすさ・性能などの改善 |
| 新規 | 新しい機能の追加 |
| 調査 | 原因や仕様などを調査するチケット |
| 問い合わせ | 仕様確認・操作方法などの問い合わせ |
| 緊急 | 緊急対応が必要なもの |

## `notifications`（通知）

- テーブル・列にDBのコメントあり
- user_id・read_at にインデックス

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `user_id` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `type` | varchar(30) |  |  | ✓ |  |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `task_id` | bigint unsigned |  | `tasks.id` |  |  |  |
| `actor_id` | bigint unsigned |  | `users.id` |  |  |  |
| `message` | varchar(255) |  |  | ✓ |  |  |
| `read_at` | datetime(3) |  |  |  |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

## `task_comments`（タスクのコメント）

- テーブル・列にDBのコメントあり
- task_id・created_at にインデックス
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `task_id` | bigint unsigned |  | `tasks.id` | ✓ |  |  |
| `user_id` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `type` | varchar(20) |  |  | ✓ |  |  |
| `body` | text |  |  | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

## `task_images`（タスクの修正内容に貼る画像）

- テーブル・列にDBのコメントあり
- task_id・position にインデックス
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `task_id` | bigint unsigned |  | `tasks.id` |  |  |  |
| `position` | int unsigned |  |  | ✓ |  |  |
| `content_type` | varchar(30) |  |  | ✓ |  |  |
| `data` | mediumblob |  |  | ✓ |  |  |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

> ※貼った時点で保存し(task_id は NULL)、タスクを保存したときに task_id を入れる。付かないまま24時間たったものは削除する

## `project_logs`（プロジェクトの変更履歴）

- テーブル・列にDBのコメントあり
- project_id・created_at にインデックス
- 削除しない

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `user_id` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `type` | varchar(20) |  |  | ✓ |  |  |
| `body` | text |  |  | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |

## `screens`（画面名管理）

- project_idとnameで複合ユニーク制約
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `name` | varchar(50) |  |  | ✓ |  |  |
| `color` | varchar(7) |  |  | ✓ |  | ※画面名の色(#RRGGBB。初期値 #f1f5f9) |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |

## `project_technologies`（プロジェクトで使っている技術）

- project_idとnameで複合ユニーク制約
- 物理削除

| 列名 | データ型 | PK | FK | NOT NULL | オートインクリメント | 備考 |
| --- | --- | :---: | --- | :---: | :---: | --- |
| `id` | bigint unsigned | ✓ |  | ✓ | ✓ |  |
| `project_id` | bigint unsigned |  | `projects.id` | ✓ |  |  |
| `name` | varchar(50) |  |  | ✓ |  | ※技術名(例: PHP)。照合順序は utf8mb4_0900_as_ci(大文字・小文字を区別しない) |
| `version` | varchar(50) |  |  |  |  | ※バージョン(例: 8.3.36)。NULL は未設定 |
| `creater` | bigint unsigned |  | `users.id` | ✓ |  |  |
| `created_at` | datetime(3) |  |  | ✓ |  |  |
| `updater` | bigint unsigned |  | `users.id` |  |  |  |
| `updated_at` | datetime(3) |  |  |  |  |  |

## 値の決まり

- users.role:1=管理者 2=リーダー 3=一般ユーザー
- users.password:bcrypt でハッシュ化した値(平文は保存しない)
- tasks.status:未対応/対応中/レビュー中/完了/対応中止
- board_lists.color:リストの背景色(#RRGGBB。明るめの色)。既存の5つはステータスの色を明るくしたもの(未対応 #e2e8f0 / 対応中 #dbeafe / レビュー中 #fef3c7 / 完了 #dcfce7 / 対応中止 #fee2e2)。追加したリストは作成時に選ぶ(同じ色でもよい)
- board_lists:プロジェクトごとのボードのリスト。position が左からの並び順。既存の5つ(未対応/対応中/レビュー中/完了/対応中止)は status にそのステータスが入り、名前の変更・削除はできない。追加したリストは status が NULL。プロジェクト作成時に既存の5つを作る
- tasks.list_id:追加したリストに入っているときのリスト(既存の5つのときは NULL で、status のリストに入る)。追加したリストに入っているタスクの status は「対応中」にして、未完了として扱う(進捗度・期限の色・メンバーを外すときのチェック)
- projects.phase:企画/要件定義/設計/開発/テスト/リリース/保守/終了(作成時は企画)
- task_assignees:タスクの担当者(1タスクに1人以上)。以前の tasks.user_id(担当者1人)は、マイグレーション(20260929000003_create_task_assignees)で task_assignees に移して削除した
- tasks.screen_id:画面名(そのプロジェクトの screens から選ぶ。API で必須にしている。画面名を必須にする前に作ったタスクは NULL の場合があるため、列は NULL を許可)
- screens は物理削除。タスク(削除済みを除く)で使われている画面名は削除できない
- deadline:日付のみ使う(時刻は 00:00:00)
- created_at:登録時に自動で現在日時が入る
- deleted_at:論理削除した日時。NULL が有効なデータ(users / projects / tasks)
- project_member は物理削除(ユーザー削除時は、そのユーザーの行も削除する)
- 以前の tasks.screen(自由入力の文字列)は、マイグレーション(20260929000001_create_screens)で screens に移し、tasks.screen_id に置き換えた

## DBのコメント

- tags / task_tags / notifications / task_comments / user_avatars / project_logs / task_images / project_technologies はテーブルと列に DB のコメントを付けている(それ以外のテーブルは未設定。users は追加した列のみ)
- task_comments.type:comment(人が書いたコメント)/ create(タスクを作成したときの自動コメント)/ move(タスクを移動したときの自動コメント。誰がどこからどこへ移動したかのログ代わり)/ change(項目を変更したときの自動コメント。変更内容を1行ずつ記録)。自動コメントは削除できない
- project_logs.type:create(作成)/ change(名前・詳細・期限・メンバーの変更)/ phase(フェーズの変更)。body は変更した項目を1行ずつ書いた文章(名前はそのときの名前)。user_id は操作した人
- notifications.type:project_member(プロジェクトのメンバーに追加された)/ task_assignee(タスクの担当者になった)/ task_review(タスクがレビュー中になった)/ task_cancel_request(中止依頼)/ task_comment(担当しているタスクにコメントが投稿された)/ task_mention(コメントでメンションされた)/ task_deadline(担当しているタスクの期限が迫っている)。actor_id は操作した人(期限の通知は NULL)。message は通知したときの名前で作った文章。read_at が NULL なら未読

## テーブルの管理

- テーブルは Knex のマイグレーションで作成・変更する(backend/db/migrations)
- テーブルごとに1ファイル。変更するときは既存のファイルを書き換えず、新しいマイグレーションを追加する
- 初期データ(管理者 admin)は seed で登録する(backend/db/seeds)
- 適用状況は knex_migrations / knex_migrations_lock テーブルで管理される

## dbのつながり

```text
users
 │
 ├── user_avatars(アイコン画像。1人1枚)
 ├──< projects ──< tasks
 │      │           ├──< task_assignees >── users(担当者)
 │      │           ├──< task_tags >── tags(タグ)
 │      │           └── screens(画面名)
 │      ├──< screens
 │      ├──< project_technologies(使っている技術)
 │      ├──< board_lists ──< tasks(list_id)
 │      ├──< project_logs >── users(操作した人)
 │      ├──< task_images >── tasks(修正内容の画像)
 │      └──< project_member >── users
 │
 └──< task_assignees
```
