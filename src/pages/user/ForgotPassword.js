import React, {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {postForgotPassword} from "../../comunication/FetchUser";

/**
 * ForgotPassword – request a password-reset email.
 */
function ForgotPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            await postForgotPassword(email);
            setMessage('Falls ein Konto mit dieser E-Mail existiert, wurde ein Reset-Link gesendet. Bitte prüfen Sie Ihr Postfach.');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.iconWrap}>🔑</div>
                <h2 style={styles.title}>Passwort vergessen?</h2>
                <p style={styles.subtitle}>Geben Sie Ihre E-Mail-Adresse ein und wir senden Ihnen einen Reset-Link.</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>E-Mail-Adresse</label>
                        <input
                            style={styles.input}
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            placeholder="ihre@email.com"
                        />
                    </div>
                    {error && <div style={styles.error}>{error}</div>}
                    {message && <div style={styles.success}>{message}</div>}
                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Sende...' : 'Reset-Link senden'}
                    </button>
                </form>

                <button onClick={() => navigate('/user/login')} style={styles.backLink}>
                    ← Zurück zum Login
                </button>
            </div>
        </div>
    );
}

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '3rem 1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', textAlign: 'center'},
    iconWrap: {fontSize: '2.5rem', marginBottom: '0.5rem'},
    title: {fontSize: '1.5rem', fontWeight: '800', color: '#1a1a2e', margin: '0 0 0.3rem'},
    subtitle: {fontSize: '0.88rem', color: '#888', margin: '0 0 1.5rem'},
    form: {textAlign: 'left'},
    field: {marginBottom: '1rem'},
    label: {display: 'block', fontWeight: '600', fontSize: '0.85rem', color: '#444', marginBottom: '0.4rem'},
    input: {width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #dde1f0', fontSize: '0.95rem', background: '#f8f9ff', boxSizing: 'border-box'},
    btn: {width: '100%', padding: '0.75rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer', marginTop: '0.5rem'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '7px', padding: '0.6rem 0.9rem', color: '#c0392b', fontSize: '0.875rem', marginBottom: '0.8rem'},
    success: {background: '#efffee', border: '1px solid #a0d4a0', borderRadius: '8px', padding: '0.6rem 0.9rem', color: '#2a7d2a', fontSize: '0.875rem', marginBottom: '0.8rem'},
    backLink: {background: 'none', border: 'none', color: '#4a7fd4', cursor: 'pointer', fontSize: '0.88rem', marginTop: '1rem'},
};

export default ForgotPassword;
