import React, {useState} from 'react';
import {useNavigate, useSearchParams} from 'react-router-dom';
import zxcvbn from 'zxcvbn';
import {postResetPassword} from "../../comunication/FetchUser";

const STRENGTH_CONFIG = [
    {label: 'Sehr schwach', color: '#e74c3c'},
    {label: 'Schwach',      color: '#e67e22'},
    {label: 'Mittel',       color: '#f1c40f'},
    {label: 'Stark',        color: '#2ecc71'},
    {label: 'Sehr stark',   color: '#27ae60'},
];

function getPasswordStrength(password) {
    if (!password) return {score: 0, label: '', color: '#e0e0e0', feedback: [], crackTime: ''};
    const result = zxcvbn(password);
    const cfg = STRENGTH_CONFIG[result.score];
    const feedback = [result.feedback.warning, ...result.feedback.suggestions].filter(Boolean);
    return {score: result.score, ...cfg, feedback, crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second};
}

/**
 * ResetPassword – enter new password using the token from the reset email.
 *
 * Security note: After reset, existing secrets encrypted with the old password
 * become inaccessible because the AES key was derived from that old password.
 */
function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') || '';

    const [newPassword, setNewPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const strength = getPasswordStrength(newPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirm) {
            setError('Passwörter stimmen nicht überein.');
            return;
        }
        if (!token) {
            setError('Ungültiger Reset-Link.');
            return;
        }
        try {
            await postResetPassword(token, newPassword);
            setSuccess('Passwort erfolgreich zurückgesetzt! Sie werden zum Login weitergeleitet...');
            setTimeout(() => navigate('/user/login'), 2000);
        } catch (err) {
            setError(err.message);
        }
    };

    if (!token) {
        return (
            <div style={styles.page}>
                <div style={styles.card}>
                    <div style={styles.error}>Kein gültiger Reset-Token gefunden. Bitte fordern Sie einen neuen Link an.</div>
                    <button onClick={() => navigate('/user/forgot-password')} style={styles.btn}>Neuen Link anfordern</button>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <div style={styles.iconWrap}>🔐</div>
                <h2 style={styles.title}>Neues Passwort setzen</h2>

                <div style={styles.warning}>
                    ⚠️ <strong>Wichtig:</strong> Nach dem Zurücksetzen sind Ihre bestehenden verschlüsselten Secrets
                    nicht mehr zugänglich, da der Verschlüsselungsschlüssel aus Ihrem alten Passwort abgeleitet wurde.
                </div>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>Neues Passwort</label>
                        <input style={styles.input} type="password" value={newPassword}
                               onChange={e => setNewPassword(e.target.value)} required placeholder="••••••••"/>
                    </div>

                    {newPassword && (
                        <div style={styles.strengthBox}>
                            <div style={styles.strengthBarRow}>
                                {[0,1,2,3,4].map(i => (
                                    <div key={i} style={{...styles.strengthSegment, background: i <= strength.score ? strength.color : '#e8eaf0'}}/>
                                ))}
                                <span style={{...styles.strengthLabel, color: strength.color}}>{strength.label}</span>
                            </div>
                            <div style={styles.crackTime}>⏱ Knackzeit: <strong>{strength.crackTime}</strong></div>
                            {strength.feedback.map((tip, i) => (
                                <div key={i} style={styles.feedbackTip}>💡 {tip}</div>
                            ))}
                        </div>
                    )}
                    <div style={styles.pwRules}>
                        <Rule ok={newPassword.length >= 8} text="Mindestens 8 Zeichen"/>
                        <Rule ok={/[A-Z]/.test(newPassword)} text="Grossbuchstabe (A-Z)"/>
                        <Rule ok={/[0-9]/.test(newPassword)} text="Zahl (0-9)"/>
                        <Rule ok={/[@$!%*?&._\-]/.test(newPassword)} text="Sonderzeichen (@$!%*?&._-)"/>
                    </div>

                    <div style={styles.field}>
                        <label style={styles.label}>Passwort bestätigen</label>
                        <input style={styles.input} type="password" value={confirm}
                               onChange={e => setConfirm(e.target.value)} required placeholder="••••••••"/>
                    </div>

                    {error && <div style={styles.error}>{error}</div>}
                    {success && <div style={styles.success}>{success}</div>}

                    <button type="submit" style={styles.btn}>Passwort zurücksetzen</button>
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

const styles = {
    page: {display: 'flex', justifyContent: 'center', padding: '3rem 1rem'},
    card: {background: '#fff', border: '1px solid #e8eaf0', borderRadius: '16px', padding: '2.5rem', width: '100%', maxWidth: '440px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', textAlign: 'center'},
    iconWrap: {fontSize: '2.5rem', marginBottom: '0.5rem'},
    title: {fontSize: '1.5rem', fontWeight: '800', color: '#1a1a2e', margin: '0 0 1rem'},
    warning: {background: '#fff8e1', border: '1px solid #ffe082', borderRadius: '8px', padding: '0.8rem 1rem', fontSize: '0.85rem', color: '#7b5800', textAlign: 'left', marginBottom: '1.2rem'},
    form: {textAlign: 'left'},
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
    btn: {width: '100%', padding: '0.75rem', background: '#4a7fd4', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer', marginTop: '0.5rem'},
    error: {background: '#fdeaea', border: '1px solid #f5a0a0', borderRadius: '7px', padding: '0.6rem 0.9rem', color: '#c0392b', fontSize: '0.875rem', marginBottom: '0.8rem'},
    success: {background: '#efffee', border: '1px solid #a0d4a0', borderRadius: '8px', padding: '0.6rem 0.9rem', color: '#2a7d2a', fontSize: '0.875rem', marginBottom: '0.8rem'},
};

export default ResetPassword;
