import {Link, useNavigate} from 'react-router-dom';
import {useState} from "react";
import {postUserLogin} from "../../comunication/FetchUser";
import TwoFactorVerify from "./TwoFactorVerify";

const BACKEND_URL = `${process.env.REACT_APP_API_PROTOCOL}://${process.env.REACT_APP_API_HOST}:${process.env.REACT_APP_API_PORT}`;

/**
 * LoginUser – supports password login and Google SSO.
 * If 2FA is enabled, shows the TwoFactorVerify step after password check.
 */
function LoginUser({loginValues, setLoginValues}) {
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState('');
    const [tempToken, setTempToken] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        try {
            const data = await postUserLogin(loginValues);
            if (data.requiresTwoFactor) {
                setTempToken(data.tempToken);
                return;
            }
            setLoginValues(prev => ({...prev, userId: data.userId, token: data.token, role: data.role}));
            navigate('/');
        } catch (error) {
            setErrorMessage(error.message);
        }
    };

    // Show 2FA step if needed
    if (tempToken) {
        return <TwoFactorVerify tempToken={tempToken} setLoginValues={setLoginValues}/>;
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.iconWrap}>🔐</div>
                <h2 style={styles.title}>Willkommen zurück</h2>
                <p style={styles.subtitle}>Melden Sie sich an um Ihre Secrets zu verwalten</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>E-Mail</label>
                        <input style={styles.input} type="text" value={loginValues.email}
                               onChange={(e) => setLoginValues(prev => ({...prev, email: e.target.value}))}
                               required placeholder="ihre@email.com"/>
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Passwort</label>
                        <input style={styles.input} type="password" value={loginValues.password}
                               onChange={(e) => setLoginValues(prev => ({...prev, password: e.target.value}))}
                               required placeholder="••••••••"/>
                    </div>
                    {errorMessage && <div style={styles.error}>{errorMessage}</div>}
                    <button type="submit" style={styles.btn}>Einloggen →</button>
                    <div style={{textAlign: 'center', marginTop: '0.8rem'}}>
                        <Link to="/user/forgot-password" style={{fontSize: '0.85rem', color: '#4a7fd4'}}>
                            Passwort vergessen?
                        </Link>
                    </div>
                </form>

                <div style={styles.divider}><span>oder</span></div>

                {/* Google SSO Login */}
                <a href={`${BACKEND_URL}/oauth2/authorization/google`} style={styles.googleBtn}>
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                         alt="Google" style={{width: '20px', marginRight: '10px'}}/>
                    Mit Google einloggen
                </a>
            </div>
        </div>
    );
}

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '3rem 1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', textAlign: 'center'},
    iconWrap: {fontSize: '2.5rem', marginBottom: '0.5rem'},
    title: {fontSize: '1.6rem', fontWeight: '800', color: '#1a1a2e', margin: '0 0 0.3rem'},
    subtitle: {fontSize: '0.9rem', color: '#888', margin: '0 0 1.5rem'},
    form: {textAlign: 'left'},
    field: {marginBottom: '1rem'},
    label: {display: 'block', fontWeight: '600', fontSize: '0.85rem', color: '#444', marginBottom: '0.4rem'},
    input: {width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #dde1f0', fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box', background: '#f8f9ff'},
    btn: {width: '100%', padding: '0.75rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer', marginTop: '0.5rem'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '7px', padding: '0.6rem 0.9rem', color: '#c0392b', fontSize: '0.875rem', marginBottom: '0.8rem'},
    divider: {display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.2rem 0', color: '#bbb', fontSize: '0.85rem'},
    googleBtn: {display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.7rem', border: '1.5px solid #dde1f0', borderRadius: '8px', color: '#444', textDecoration: 'none', fontWeight: '600', fontSize: '0.9rem', background: '#fff'},
};

export default LoginUser;
