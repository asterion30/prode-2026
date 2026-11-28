// js/auth.js
import { supabase, isMock } from "./supabase-config.js";

let currentUser = null;
let currentAlias = null;
let currentAvatarUrl = null;

const MOCK_STORAGE_KEY = "prode_mock_user";

export function initAuth(onUserChange) {
    const stored = localStorage.getItem(MOCK_STORAGE_KEY);
    if (stored) {
        try {
            const user = JSON.parse(stored);
            currentUser = { id: user.uid, last_jackpot_win: user.last_jackpot_win || null };
            currentAlias = user.alias || "Visitante Prode";
            currentAvatarUrl = user.avatarUrl || '/assets/avatar.webp';
            onUserChange(currentUser, currentAlias, user.score || 0, currentAvatarUrl);
        } catch (e) {
            console.error("Error al leer sesión mock:", e);
            onUserChange(null, null, 0);
        }
    } else {
        onUserChange(null, null, 0);
    }
}

/**
 * Crea o inicia una sesión directa para el Tour Interactivo
 */
export function startTourSession(alias = "Visitante Prode") {
    const mockUid = "mock_tour_" + Math.random().toString(36).substr(2, 9);
    const userData = {
        uid: mockUid,
        alias: (alias || '').trim() || "Visitante Prode",
        score: 145,
        avatarUrl: '/assets/avatar.webp',
        isTour: true
    };
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(userData));
    return userData;
}

/**
 * Inicia sesión con un alias dado
 */
export function loginMockUser(alias) {
    startTourSession(alias);
    location.reload();
}

/**
 * Mantenido por compatibilidad
 */
export async function signInWithSocial(provider) {
    startTourSession("Fanático del Prode");
    location.reload();
}

export async function loginWithEmail(email, nombre, apellido, legajo) {
    const alias = [nombre, apellido].filter(Boolean).join(' ') || "Visitante Prode";
    startTourSession(alias);
    location.reload();
    return { needsConfirmation: false };
}

export function getCurrentUser() {
    return { user: currentUser, alias: currentAlias, avatarUrl: currentAvatarUrl };
}

/**
 * Actualiza el avatar_url en el estado local
 */
export async function updateAvatarUrl(userId, url) {
    currentAvatarUrl = url;
    const stored = localStorage.getItem(MOCK_STORAGE_KEY);
    if (stored) {
        try {
            const user = JSON.parse(stored);
            user.avatarUrl = url;
            localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(user));
        } catch(e) {}
    }
    return null;
}

/**
 * Cierra la sesión (Modo Mock / Tour)
 */
export async function logOut() {
    localStorage.removeItem(MOCK_STORAGE_KEY);
    location.reload();
}

