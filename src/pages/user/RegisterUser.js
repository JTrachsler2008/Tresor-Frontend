import React, {useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';
import zxcvbn from 'zxcvbn';
import {postUser} from "../../comunication/FetchUser";

// Google reCAPTCHA v2 test site key (always passes – replace with real key in production)
const RECAPTCHA_SITE_KEY = '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI';

const STRENGTH_CONFIG = [
    {label: 'Sehr schwach', color: '#e74c3c'},
    {label: 'Schwach',      color: '#e67e22'},
    {label: 'Mittel',       color: '#f1c40f'},
    {label: 'Stark',        color: '#2ecc71'},
    {label: 'Sehr stark',   color: '#27ae60'},
];

function getPasswordStrength(password) {
    if (!password) return {score: 0, label: '', color: '#e0e0e0', feedback: []};
    const result = zxcvbn(password);
    const cfg = STRENGTH_CONFIG[result.score];
    const feedback = [
        result.feedback.warning,
        ...result.feedback.suggestions,
    ].filter(Boolean);
    return {score: result.score, ...cfg, feedback, crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second};
}

/**
 * RegisterUser – with password strength indicator and reCAPTCHA v2.
 */
function RegisterUser({loginValues, setLoginValues}) {
    const navigate = useNavigate();
    const recaptchaRef = useRef(null);
    const initialState = {firstName: "", lastName: "", email: "", password: "", passwordConfirmation: ""};
    const [credentials, setCredentials] = useState(initialState);
    const [captchaToken, setCaptchaToken] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const strength = getPasswordStrength(credentials.password);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        if (credentials.password !== credentials.passwordConfirmation) {
            setErrorMessage('Passwort und Bestätigung stimmen nicht überein.');
            return;
        }
        if (!captchaToken) {
            setErrorMessage('Bitte bestätigen Sie, dass Sie kein Roboter sind.');
            return;
        }
        try {
            await postUser({...credentials, recaptchaToken: captchaToken});
            setSuccessMessage('Registrierung erfolgreich! Weiterleitung zum Login...');
            setCredentials(initialState);
            setCaptchaToken('');
            if (recaptchaRef.current) recaptchaRef.current.reset();
            setTimeout(() => navigate('/user/login'), 1500);
        } catch (error) {
            setErrorMessage(error.message);
            if (recaptchaRef.current) recaptchaRef.current.reset();
            setCaptchaToken('');
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.cardHeader}>
                    <span style={styles.icon}>👤</span>
                    <div>
                        <h2 style={styles.title}>Konto erstellen</h2>
                        <p style={styles.subtitle}>Registrieren Sie sich um Ihre Secrets zu verwalten</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={styles.grid}>
                        <div style={styles.section}>
                            <p style={styles.sectionLabel}>PERSÖNLICHE DATEN</p>
                            <Field label="Vorname" value={credentials.firstName} placeholder="Max"
                                   onChange={v => setCredentials(p => ({...p, firstName: v}))}/>
                            <Field label="Nachname" value={credentials.lastName} placeholder="Mustermann"
                                   onChange={v => setCredentials(p => ({...p, lastName: v}))}/>
                            <Field label="E-Mail" value={credentials.email} placeholder="max@beispiel.ch" type="email"
                                   onChange={v => setCredentials(p => ({...p, email: v}))}/>
                        </div>
                        <div style={styles.section}>
                            <p style={styles.sectionLabel}>SICHERHEIT</p>
                            <Field label="Passwort" value={credentials.password} placeholder="••••••••" type="password"
                                   onChange={v => setCredentials(p => ({...p, password: v}))}/>

                            {/* zxcvbn password strength meter */}
                            {credentials.password && (
                                <div style={styles.strengthBox}>
                                    <div style={styles.strengthBarRow}>
                                        {[0,1,2,3,4].map(i => (
                                            <div key={i} style={{
                                                ...styles.strengthSegment,
                                                background: i <= strength.score ? strength.color : '#e8eaf0',
                                            }}/>
                                        ))}
                                        <span style={{...styles.strengthLabel, color: strength.color}}>
                                            {strength.label}
                                        </span>
                                    </div>
                                    <div style={styles.crackTime}>
                                        ⏱ Knackzeit: <strong>{strength.crackTime}</strong>
                                    </div>
                                    {strength.feedback.map((tip, i) => (
                                        <div key={i} style={styles.feedbackTip}>💡 {tip}</div>
                                    ))}
                                </div>
                            )}
                            <div style={styles.pwRules}>
                                <Rule ok={credentials.password.length >= 8} text="Mindestens 8 Zeichen"/>
                                <Rule ok={/[A-Z]/.test(credentials.password)} text="Grossbuchstabe (A-Z)"/>
                                <Rule ok={/[0-9]/.test(credentials.password)} text="Zahl (0-9)"/>
                                <Rule ok={/[@$!%*?&._\-]/.test(credentials.password)} text="Sonderzeichen (@$!%*?&._-)"/>
                            </div>

                            <Field label="Passwort bestätigen" value={credentials.passwordConfirmation}
                                   placeholder="••••••••" type="password"
                                   onChange={v => setCredentials(p => ({...p, passwordConfirmation: v}))}/>

                            <div style={styles.infoBox}>
                                <span style={styles.infoText}>🔒 Ihr Passwort wird mit BCrypt + Salt &amp; Pepper gesichert gespeichert.</span>
                            </div>
                        </div>
                    </div>

                    {/* reCAPTCHA v2 widget */}
                    <div style={styles.captchaWrap}>
                        <ReCAPTCHA
                            ref={recaptchaRef}
                            sitekey={RECAPTCHA_SITE_KEY}
                            onChange={token => setCaptchaToken(token || '')}
                            onExpired={() => setCaptchaToken('')}
                        />
                    </div>

                    {errorMessage && <div style={styles.error}>{errorMessage}</div>}
                    {successMessage && <div style={styles.success}>{successMessage}</div>}

                    <div style={styles.actions}>
                        <button type="submit" style={styles.btnPrimary}>✓ Registrieren</button>
                        <button type="button" onClick={() => navigate('/user/login')} style={styles.btnSecondary}>
                            Bereits registriert? Einloggen
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const Rule = ({ok, text}) => (
    <div style={{fontSize: '0.78rem', color: ok ? '#27ae60' : '#aaa', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.15rem'}}>
        <span>{ok ? '✓' : '○'}</span> {text}
    </div>
);

const Field = ({label, value, onChange, placeholder, type = "text"}) => (
    <div style={styles.field}>
        <label style={styles.label}>{label}</label>
        <input style={styles.input} type={type} value={value}
               onChange={e => onChange(e.target.value)} required placeholder={placeholder}/>
    </div>
);

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2rem', width: '100%', maxWidth: '750px', boxShadow: '0 4px 24px rgba(0,0,0,0.07)'},
    cardHeader: {display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #f0f2f8'},
    icon: {fontSize: '2.5rem'},
    title: {margin: '0 0 0.2rem', fontSize: '1.5rem', fontWeight: '800', color: '#1a1a2e'},
    subtitle: {margin: 0, fontSize: '0.88rem', color: '#888'},
    grid: {display: 'flex', gap: '2rem', flexWrap: 'wrap'},
    section: {flex: '1 1 280px'},
    sectionLabel: {fontSize: '0.75rem', fontWeight: '700', color: '#4a7fd4', letterSpacing: '0.8px', margin: '0 0 1rem'},
    field: {marginBottom: '1rem'},
    label: {display: 'block', fontWeight: '600', fontSize: '0.85rem', color: '#444', marginBottom: '0.4rem'},
    input: {width: '100%', padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #dde1f0', fontSize: '0.95rem', background: '#f8f9ff', boxSizing: 'border-box'},
    strengthBox: {background: '#f8f9ff', border: '1px solid #e0e4f4', borderRadius: '8px', padding: '0.7rem', marginBottom: '0.7rem'},
    strengthBarRow: {display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '0.4rem'},
    strengthSegment: {flex: 1, height: '7px', borderRadius: '4px', transition: 'background 0.3s'},
    strengthLabel: {fontSize: '0.78rem', fontWeight: '700', minWidth: '75px', marginLeft: '6px'},
    crackTime: {fontSize: '0.78rem', color: '#666', marginBottom: '0.3rem'},
    feedbackTip: {fontSize: '0.76rem', color: '#b07800', marginTop: '0.2rem'},
    pwRules: {marginBottom: '1rem'},
    infoBox: {background: '#eef6ff', border: '1px solid #b3d4f5', borderRadius: '8px', padding: '0.7rem 1rem', marginTop: '0.5rem'},
    infoText: {fontSize: '0.82rem', color: '#2c5f8a', lineHeight: '1.5'},
    captchaWrap: {marginTop: '1.2rem'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '8px', padding: '0.7rem 1rem', color: '#c0392b', fontSize: '0.88rem', marginTop: '1rem'},
    success: {background: '#efffee', border: '1px solid #a0d4a0', borderRadius: '8px', padding: '0.7rem 1rem', color: '#2a7d2a', fontSize: '0.88rem', marginTop: '1rem'},
    actions: {display: 'flex', gap: '0.8rem', marginTop: '1.5rem', alignItems: 'center', flexWrap: 'wrap'},
    btnPrimary: {padding: '0.7rem 1.5rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer'},
    btnSecondary: {background: 'none', border: 'none', color: '#4a7fd4', cursor: 'pointer', fontSize: '0.88rem', fontWeight: '600', padding: '0.7rem 0'},
};

export default RegisterUser;
