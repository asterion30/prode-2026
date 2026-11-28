// js/supabase-config.js
// Prode Deportivo — Modo Tour / Showcase Mundial 2030 (100% Autónomo sin conexión a DB)
export const isMock = true;

// Safe dummy stub para asegurar que llamadas residuales no arrojen excepciones
const createDummyQuery = () => {
    const builder = {
        select: () => builder,
        insert: () => Promise.resolve({ data: [], error: null }),
        update: () => builder,
        upsert: () => Promise.resolve({ data: [], error: null }),
        delete: () => builder,
        eq: () => builder,
        neq: () => builder,
        ilike: () => builder,
        order: () => builder,
        limit: () => builder,
        single: () => Promise.resolve({ data: null, error: null }),
        then: (resolve) => resolve({ data: [], error: null })
    };
    return builder;
};

export const supabase = {
    from: () => createDummyQuery(),
    channel: () => ({
        on: function() { return this; },
        subscribe: function() { return this; }
    }),
    removeChannel: () => {},
    rpc: () => Promise.resolve({ data: null, error: null }),
    storage: {
        from: () => ({
            upload: () => Promise.resolve({ data: null, error: null }),
            getPublicUrl: () => ({ data: { publicUrl: '/assets/avatar.webp' } })
        })
    },
    auth: {
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        signOut: () => Promise.resolve({ error: null })
    }
};

