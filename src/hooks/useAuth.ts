
import { useEffect } from 'react';
import { createClient } from '../lib/supabase/client';
import { useStore } from '../store/useStore';

export const useAuth = () => {
    const { setUser } = useStore();

    useEffect(() => {
        const supabase = createClient();

        // Check initial session
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user?.email) {
                setUser(session.user.email);
            }
        });

        // Listen for changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user?.email);
        });

        return () => subscription.unsubscribe();
    }, [setUser]);
};
