import React, {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {postTwoFactorVerify} from "../../comunication/FetchUser";

/**
 * 2FA verification step shown after successful password login when 2FA is enabled.
 */
function TwoFactorVerify({tempToken, setLoginValues}) {
    const navigate = useNavigate();
    const [code, setCode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = await postTwoFactorVerify(tempToken, code);
            setLoginValues(prev => ({...prev, userId: data.userId, token: data.token, role: data.role}));
            navigate('/');
        } catch (err) {
            setError(err.message);
            setCode('');
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.icon}>📱</div>
                <h2 style={styles.title}>Zwei-Faktor-Authentifizierung</h2>
                <p style={styles.subtitle}>Geben Sie den 6-stelligen Code aus Ihrer Authenticator-App ein.</p>
                <form onSubmit={handleSubmit}>
                    <input
                        style={styles.codeInput}
                        type="text"
                        value={code}
                        onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        maxLength={6}
                        autoFocus
                    />
                    {error && <div style={styles.error}>{error}</div>}
                    <button type="submit" style={styles.btn} disabled={code.length !== 6}>
                        Bestätigen
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '3rem 1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '380px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', textAlign: 'center'},
    icon: {fontSize: '3rem', marginBottom: '0.5rem'},
    title: {fontSize: '1.4rem', fontWeight: '800', color: '#1a1a2e', margin: '0 0 0.3rem'},
    subtitle: {fontSize: '0.88rem', color: '#888', margin: '0 0 1.5rem'},
    codeInput: {width: '100%', padding: '0.9rem', fontSize: '1.8rem', textAlign: 'center', letterSpacing: '0.5rem', borderRadius: '10px', border: '2px solid #dde1f0', background: '#f8f9ff', boxSizing: 'border-box', marginBottom: '1rem'},
    btn: {width: '100%', padding: '0.75rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '7px', padding: '0.6rem', color: '#c0392b', fontSize: '0.875rem', marginBottom: '0.8rem'},
};

export default TwoFactorVerify;
