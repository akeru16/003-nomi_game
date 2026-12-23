'use client';

import { SchoolField } from '../../components/Campus';
import { schoolName } from '@/lib/campus';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { GAME_TAGS } from '@/data/games';
import { supabase } from '@/lib/supabase';
import styles from '../../guide/guide.module.css';

export default function Form() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [draft, setDraft] = useState('');
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? '').trim();
    const title = read('title');
    const university = schoolName(read('university'));
    const min = Number(read('min'));
    const max = Number(read('max')) || null;
    if (
      (max && max < min) ||
      (university && (university.length < 2 || university.length > 64))
    ) {
      setMessage(
        '人数の範囲と大学名（空欄または2〜64文字）を確認してください。',
      );
      return;
    }
    const description = [read('region'), read('description')]
      .filter(Boolean)
      .join('｜');
    const rules = read('rules')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const tags = data.getAll('tags').map(String);
    setDraft('');
    if (!title || !read('description') || rules.length > 30 || rules.length < 2 || !tags.length) {
      setMessage(
        'ゲーム名と紹介文、2〜30行の手順、タグを1つ以上入力してください。',
      );
      return;
    }
    setBusy(true);
    setMessage('送信中…');
    try {
      const { error } = await supabase.rpc('submit_campus_game', {
        p_university: university || null,
        p_min: min,
        p_max: max,
        p_title: title,
        p_description: description,
        p_rules: rules,
        p_tags: tags,
      });
      if (error?.code === 'PT429') {
        setMessage('この回線からの投稿が集中しています。1時間ほど待ってから再度お試しください。');
        return;
      }
      if (error?.code === 'PT409') {
        setMessage('同じタイトルと手順の原稿をすでに受け付けています。');
        return;
      }
      if (error) throw error;
      setDone(true);
    } catch {
      setMessage(
        '受付を確認できませんでした。入力は残っています。下の原稿をコピーして、メールでも投稿できます。',
      );
      setDraft(
        [
          title,
          university,
          min + '〜' + (max ?? '') + '人',
          description,
          ...rules,
          tags.join('・'),
        ].join('\n'),
      );
    } finally {
      setBusy(false);
    }
  }

  if (done)
    return (
      <section role="status">
        投稿を受け付けました。ご協力ありがとうございます！
        <Link href="/">掲示板に戻る</Link>
      </section>
    );
  return (
    <form
      onSubmit={submit}
      onChange={() => {
        setDraft('');
        setMessage('');
      }}
    >
      <fieldset disabled={busy} style={{ border: 0, minWidth: 0 }}>
        <label>
          ゲーム名
          <input
            name="title"
            required
            maxLength={80}
            placeholder="例　山手線ゲーム・逆回り版"
          />
        </label>
        <SchoolField />
        <div className={styles.grid}>
          <label>
            最少人数
            <input
              required
              type="number"
              name="min"
              min="2"
              max="99"
              placeholder="例 4"
            />
          </label>
          <label>
            最多人数（上限なしなら空欄）
            <input
              type="number"
              name="max"
              min="2"
              max="99"
              placeholder="例 8"
            />
          </label>
        </div>
        <label>
          地域（任意）
          <input name="region" maxLength={24} placeholder="例　関西" />
        </label>
        <label>
          道具・面白いところ
          <textarea
            name="description"
            required
            maxLength={450}
            placeholder="4〜8人、道具なし。駅名が出るたびに順番が逆転！"
          />
        </label>
        <label>
          遊び方（1手順ずつ改行）
          <textarea
            name="rules"
            rows={6}
            required
            maxLength={1600}
            placeholder={
              '輪になり、街にあるものを順番に言う。\n駅名が出たら逆回り。\n同じ答えが出たら終了。何個続いたか数えよう。'
            }
          />
        </label>
        <p>タグを選択</p>
        <div className={styles.prompt}>
          {GAME_TAGS.filter((tag) => tag !== '18禁').map((tag) => (
            <label key={tag} style={{ margin: 0 }}>
              <input type="checkbox" name="tags" value={tag} /> {tag}
            </label>
          ))}
        </div>
        <label>
          <input type="checkbox" required />{' '}
          自分の言葉で書き、個人情報、飲酒を罰にするルール、危険行為や強要を含めていません。
          <Link href="/terms" target="_blank">
            利用規約
          </Link>
          と
          <Link href="/privacy" target="_blank">
            プライバシーポリシー
          </Link>
          を確認し、公開に同意します。
        </label>
        <div className={styles.prompt}>
          <button>確認用に投稿を送る</button>
        </div>
      </fieldset>
      <p role="status">{message}</p>
      {draft && (
        <>
          <textarea readOnly aria-label="メール用原稿" rows={6} value={draft} />
          <a href="mailto:contact@nomi-game.work?subject=ゲーム投稿">
            contact@nomi-game.work にメールする
          </a>
        </>
      )}
    </form>
  );
}
