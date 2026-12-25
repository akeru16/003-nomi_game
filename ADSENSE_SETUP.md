# のみげーむ 公開・再審査チェック

## 投稿の受付を有効にする

1. 接続先の Supabase で既存の games テーブルを確認し、SQL Editor で [submissions.sql](supabase/submissions.sql) 、続いて [campus.sql](supabase/campus.sql) を一度ずつ実行する。games への匿名書き込み権限は不要。古い remove_login.sql は投稿機能の導入手順には使わない。
2. ステージングで /post からテスト投稿し、game_submissions にだけ届くことを確認する。匿名利用者が原稿を閲覧できないことも確認する。受付エラー時の連絡先 contact@nomi-game.work の受信確認も行う。
3. 運営が原稿を読み、危険行為・飲酒の強要・個人情報・権利侵害・重複がないか、初見で遊べるか確認する。必要なら原稿を編集し、campus.sql末尾の承認例で対象IDだけを公開する。非掲載の原稿は削除する。連投制限は abuse_controls.sql で設定する。
4. 公開後はトップの「最新」、地域名検索、詳細ページで確認する。サイトマップはビルド時生成のため、新規ゲームのURLは再ビルド後に反映される。

## 広告の設定

- 公開環境の NEXT_PUBLIC_ADSENSE_CLIENT_ID と src/app/layout.tsx の所有権確認用メタタグ、public/ads.txt の媒体IDを同じアカウントに揃える。
- npm run build -- --webpack で検証し、既存のホスティング環境へ反映する。公開サイトで /ads.txt、/robots.txt、/sitemap.xml、/tools、/post、/games/13 を確認する。
- [AdSenseのサイト要件](https://support.google.com/adsense/answer/7299563?hl=ja)と管理画面に表示された不承認理由を照合し、該当項目を解決後に再審査を申請する。
- 手動広告を有効にするには、ディスプレイ広告ユニットの数値IDを NEXT_PUBLIC_ADSENSE_SLOT に設定して再ビルドする。未設定時は手動広告枠を描画しない。クエリのないトップ末尾だけに設置している。自動広告は管理画面側で別に制御されるため、手動枠だけで運用する場合はオフにする。
- 投稿・ゲーム操作中の画面に広告が重ならないことを実機で確認する。自分で広告をクリックしない。
