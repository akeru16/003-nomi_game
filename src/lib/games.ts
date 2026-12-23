import { withEdition } from '@/data/editions';
import { supabase } from './supabase';

// Game type for database
export interface Game {
    id: number;
    edited?: boolean;
    university?: string | null;
    min_players?: number | null;
    max_players?: number | null;
    title: string;
    description: string;
    rules: string[];
    materials?: string[];
    likes: number;
    dislikes: number;
    views: number;
    weekly_likes: number;
    tags: string[];
    created_at: string;
}

// Fetch all games with optional filtering and sorting
export async function getGames(options?: {
    tags?: string[];
    sortBy?: 'popular' | 'trending' | 'new';
    limit?: number;
}) {
    let query = supabase.from('games').select('*');

    // Filter by tags
    if (options?.tags && options.tags.length > 0) {
        query = query.overlaps('tags', options.tags);
    }

    // Sort
    switch (options?.sortBy) {
        case 'popular':
            query = query.order('likes', { ascending: false });
            break;
        case 'trending':
            query = query.order('weekly_likes', { ascending: false });
            break;
        case 'new':
        default:
            query = query.order('created_at', { ascending: false });
            break;
    }

    // Limit results
    if (options?.limit) {
        query = query.limit(options.limit);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching games:', error);
        return [];
    }

    return ((data || []) as Game[]).map(withEdition);
}

// Fetch a single game by ID
export async function getGameById(id: number) {
    const { data, error } = await supabase
        .from('games')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching game:', error);
        return null;
    }

    return withEdition(data as Game);
}

// Update game views
export async function incrementViews(gameId: number) {
    const { error } = await supabase.rpc('increment_views', { game_id: gameId });

    if (error) {
        console.error('Error incrementing views:', error);
    }
}

// The database derives the previous vote from this game's random browser token.
export async function applyVote(gameId: number, next: 'like' | 'dislike' | null) {
    const key = 'nomi-ballot-' + gameId;
    const token = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, token);
    const { data, error } = await supabase.rpc('cast_vote', {
        p_game: gameId, p_token: token, p_choice: next === 'like' ? 1 : next === 'dislike' ? -1 : 0
    }).single<{upvotes:number; downvotes:number}>();
    if (error || !data) throw error;
    return data;
}
