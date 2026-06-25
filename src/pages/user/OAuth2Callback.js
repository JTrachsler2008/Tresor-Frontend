import {useEffect} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';

/**
 * Landing page after Google OAuth2 login.
 * Reads token/userId/role from URL params set by the backend success handler.
 */
function OAuth2Callback({setLoginValues}) {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const token  = searchParams.get('token');
        const userId = searchParams.get('userId');
        const role   = searchParams.get('role');

        if (token && userId) {
            setLoginValues(prev => ({
                ...prev,
                userId: Number(userId),
                token,
                role,
            }));
            navigate('/');
        } else {
            navigate('/user/login');
        }
    }, []);

    return <div style={{textAlign: 'center', padding: '3rem'}}>Einloggen mit Google...</div>;
}

export default OAuth2Callback;
