import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'プライバシーポリシー - のみげーむ',
  description: 'のみげーむのプライバシーポリシー（個人情報の取り扱い）について説明します。',
};

export default function PrivacyPage() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem', lineHeight: '1.8' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>プライバシーポリシー</h1>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>1. 個人情報の利用目的</h2>
        <p>
          当サイトでは、メールでのお問い合わせや投稿の際、名前やメールアドレス等の個人情報を入力いただく場合がございます。<br />
          取得した個人情報は、お問い合わせに対する回答や必要な情報を電子メール等でご連絡する場合に利用させていただくものであり、これらの目的以外では利用いたしません。
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>2. 広告について</h2>
        <p>
          当サイトでは、第三者配信の広告サービス（Googleアドセンス）を利用しており、ユーザーの興味に応じた商品やサービスの広告を表示するため、クッキー（Cookie）を使用しております。<br />
          クッキーを使用することで当サイトはお客様のコンピュータを識別できるようになりますが、お客様個人を特定できるものではありません。<br />
          Cookieを無効にする方法やGoogleアドセンスに関する詳細は<a href="https://policies.google.com/technologies/ads?hl=ja" target="_blank" rel="noopener noreferrer" style={{color: '#0070f3', textDecoration: 'underline'}}>「広告 – ポリシーと規約 – Google」</a>をご確認ください。
        </p>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>3. 投稿と端末内の保存について</h2>
        <p>投稿原稿は掲載確認のためにSupabaseに保存し、確認後にゲーム名・任意の大学名・人数・地域・本文・タグを公開します。メールアドレスは公開しません。削除のご相談はお問い合わせ先へお願いします。</p>
        <p>大学の設定は端末内に保存し、投稿時のみ原稿の一部として送信します。プレイ報告では重複集計を防ぐため、ゲームごとに日替わりのランダムな識別子とゲーム番号・日付を保存し、集計結果を公開します。</p>
        <p>連投対策のため、投稿・投票・プレイ報告・閲覧の際、接続元IPアドレスをもとに時間帯と用途ごとに変わる識別値を作り、回数を記録します。制限用テーブルにIPアドレス自体は保存せず、期限を過ぎた記録は次の集計処理時に削除します。投票の変更・取消にはゲーム別のランダムな識別子と投票内容を端末とサーバーに保存します。</p>
        <p>大学の設定、プレイ履歴、お気に入りや投票履歴はブラウザのローカルストレージに保存します。ブラウザでサイトデータを消去すると、端末内の記録も消えます。</p>
      </section>

      <p style={{ marginTop: '3rem', fontSize: '0.9rem', color: '#666' }}>
        制定日：2026年1月12日
      </p>
    </div>
  );
}
