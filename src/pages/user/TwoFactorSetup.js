import React, {useState} from 'react';
import {postTwoFactorSetup, postTwoFactorEnable} from "../../comunication/FetchUser";

/**
 * Setup page for enabling 2FA with Google Authenticator.
 */
function TwoFactorSetup({loginValues}) {
    const [qrCode, setQrCode] = useState('');
    const [code, setCode] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [step, setStep] = useState(1);

    const handleSetup = async () => {
        setError('');
        try {
            const data = await postTwoFactorSetup(loginValues.email, loginValues.token);
            setQrCode(data.qrCode);
            setStep(2);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEnable = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await postTwoFactorEnable(loginValues.email, code, loginValues.token);
            setMessage('2FA erfolgreich aktiviert!');
            setStep(3);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h2 style={styles.title}>🔐 Zwei-Faktor-Authentifizierung</h2>
                <p style={styles.subtitle}>Schützen Sie Ihr Konto mit Google Authenticator.</p>

                {step === 1 && (
                    <div>
                        <p style={styles.text}>Nach der Aktivierung müssen Sie beim Login zusätzlich einen 6-stelligen Code aus Ihrer Authenticator-App eingeben.</p>
                        <button onClick={handleSetup} style={styles.btn}>2FA aktivieren</button>
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <p style={styles.text}>Scannen Sie diesen QR-Code mit <strong>Google Authenticator</strong>:</p>
                        {qrCode && <img src={qrCode} alt="QR Code" style={styles.qr}/>}
                        <p style={styles.text}>Geben Sie dann den generierten Code ein:</p>
                        <form onSubmit={handleEnable}>
                            <input style={styles.codeInput} type="text" value={code}
                                   onChange={e => setCode(e.target.value.replace(/\D/g,'').slice(0,6))}
                                   placeholder="000000" maxLength={6}/>
                            {error && <div style={styles.error}>{error}</div>}
                            <button type="submit" style={styles.btn} disabled={code.length !== 6}>Bestätigen &amp; aktivieren</button>
                        </form>
                    </div>
                )}

                {step === 3 && (
                    <div style={styles.success}>✅ {message}</div>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '2rem 1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '450px', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', textAlign: 'center'},
    title: {fontSize: '1.4rem', fontWeight: '800', color: '#1a1a2e', margin: '0 0 0.3rem'},
    subtitle: {fontSize: '0.88rem', color: '#888', margin: '0 0 1.5rem'},
    text: {fontSize: '0.9rem', color: '#444', margin: '0 0 1rem'},
    qr: {width: '200px', height: '200px', margin: '0 auto 1rem', display: 'block'},
    codeInput: {width: '100%', padding: '0.8rem', fontSize: '1.6rem', textAlign: 'center', letterSpacing: '0.4rem', borderRadius: '10px', border: '2px solid #dde1f0', background: '#f8f9ff', boxSizing: 'border-box', marginBottom: '1rem'},
    btn: {width: '100%', padding: '0.75rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '7px', padding: '0.6rem', color: '#c0392b', fontSize: '0.875rem', marginBottom: '0.8rem'},
    success: {background: '#efffee', border: '1px solid #a0d4a0', borderRadius: '8px', padding: '1rem', color: '#2a7d2a', fontSize: '1rem'},
};

export default TwoFactorSetup;
