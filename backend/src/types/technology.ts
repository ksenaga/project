// プロジェクトで使っている技術(プロジェクト一覧では技術名だけを表示する)
export type TechnologyRef = {
  id: number
  name: string
}

// 技術一覧で返す技術(バージョン付き。未設定なら null)
export type Technology = TechnologyRef & {
  version: string | null
}

// 追加・編集で受け取る値
export type TechnologyInput = Pick<Technology, 'name' | 'version'>
