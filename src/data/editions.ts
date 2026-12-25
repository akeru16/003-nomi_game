import type { Game } from '@/lib/games';

// Keep the submitted mechanics and omit drinking penalties from legacy posts.
export function withEdition(game: Game): Game {
    if (![1, 9, 11, 13].includes(game.id)) return game;
    const description = game.description
        .replace('指された数で飲む人が決まる！', '')
        .replace('リズムに乗れないと罰ゲーム', 'リズムに乗れないとアウト')
        .replace('飲まないといけない', '負ける');
    const rules = game.rules
        .filter(rule => !rule.includes('罰ゲーム（一杯飲むなど）') && !rule.includes('人が飲みます！'))
        .map(rule => rule
            .replace('（飲み）', '')
            .replace('真ん中にグラスを置いて', '')
            .replace(/　全員グーが3回続くと、真ん中のグラスの中の酒の量を増やす$/, '')
            .replace('パーを出した人全員が飲む', 'パーを出した人全員が負け')
            .replace('チョキが飲む', 'チョキが負け'));
    return { ...game, description, rules, edited: true };
}
