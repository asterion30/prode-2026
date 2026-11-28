// js/ranking.js
import { supabase, isMock } from "./supabase-config.js";

// Mock Data para el Tour / Showcase 2030
export const MOCK_RANKING = [
    { id: "mock_1", alias: "MessiFan99", displayName: "Leo M. (Rosario)", score: 182, exact_matches: 14, avatar_url: "/assets/avatar.webp" },
    { id: "mock_2", alias: "DibuKeeper", displayName: "Emi M. (Mar del Plata)", score: 168, exact_matches: 11, avatar_url: "/assets/avatar.webp" },
    { id: "mock_3", alias: "ScalonetaLover", displayName: "Lautaro M.", score: 154, exact_matches: 9, avatar_url: "/assets/avatar.webp" },
    { id: "mock_4", alias: "PepeMundial", displayName: "Pepe Sand", score: 139, exact_matches: 8, avatar_url: "/assets/avatar.webp" },
    { id: "mock_5", alias: "GoleadorOK", displayName: "Julián Á.", score: 125, exact_matches: 7, avatar_url: "/assets/avatar.webp" },
    { id: "mock_6", alias: "KunProde", displayName: "Sergio A.", score: 112, exact_matches: 6, avatar_url: "/assets/avatar.webp" },
    { id: "mock_7", alias: "AngelitoFideo", displayName: "Ángel Di M.", score: 98, exact_matches: 5, avatar_url: "/assets/avatar.webp" },
    { id: "mock_8", alias: "RodrigoMotor", displayName: "Rodri De P.", score: 84, exact_matches: 4, avatar_url: "/assets/avatar.webp" },
];

export function subscribeToRanking(callback) {
    if (isMock) {
        // En mock mode, leemos la data local primero y la sumamos al mock global
        let currentMock = [...MOCK_RANKING];
        const localUserStr = localStorage.getItem("prode_mock_user");
        if(localUserStr) {
            const localUser = JSON.parse(localUserStr);
            currentMock.push({ alias: localUser.alias, score: localUser.score || 0 });
        }
        
        currentMock.sort((a,b) => b.score - a.score);
        callback(currentMock);
        
        const interval = setInterval(() => {
             let updMock = [...MOCK_RANKING];
             const lcStr = localStorage.getItem("prode_mock_user");
             if(lcStr) {
                 const lc = JSON.parse(lcStr);
                 updMock.push({ alias: lc.alias, score: lc.score || 0 });
             }
             updMock.sort((a,b) => b.score - a.score);
             callback(updMock);
        }, 3000);
        return () => clearInterval(interval);
    }

    const fetchRanking = async () => {
        let { data, error } = await supabase
            .from('users')
            .select('id, alias, nombre, apellido, score, exact_matches, is_banned')
            .eq('is_banned', false)
            .order('score', { ascending: false })
            .order('exact_matches', { ascending: false })
            .order('created_at', { ascending: true })
            .limit(50);
        
        if (data) {
            callback(
                data
                    .filter(u => u.alias.toLowerCase() !== 'asterion30')
                    .map(u => ({
                        ...u,
                        displayName: (u.nombre && u.apellido)
                            ? `${u.nombre} ${u.apellido}`
                            : (u.nombre || u.apellido || u.alias || 'Usuario')
                    }))
            );
        }
    };

    fetchRanking();

    const channel = supabase
        .channel('public:users')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, payload => {
            fetchRanking();
        })
        .subscribe();

    return () => { supabase.removeChannel(channel); };
}
