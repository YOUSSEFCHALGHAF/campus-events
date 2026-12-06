import { useState } from 'react';
import { meApi } from '../api/endpoints.js';
import { useAuth } from '../context/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import { Alert } from '../components/ui.jsx';

// Profil utilisateur (F12) : nom, filière, mot de passe
export default function Profile() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState({ name: user.name, field: user.field || '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [pwdMsg, setPwdMsg] = useState(null);
  const [profileErrors, setProfileErrors] = useState({});
  const [pwdErrors, setPwdErrors] = useState({});

  async function saveProfile(e) {
    e.preventDefault();
    setProfileMsg(null); setProfileErrors({});
    try {
      const { user: updated } = await meApi.updateProfile({ name: profile.name, field: profile.field });
      setUser(updated);
      setProfileMsg({ tone: 'success', text: 'Profil mis à jour.' });
    } catch (err) {
      setProfileErrors(err.fieldErrors?.() || {});
      setProfileMsg({ tone: 'danger', text: err.message });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPwdMsg(null); setPwdErrors({});
    try {
      await meApi.changePassword(pwd.currentPassword, pwd.newPassword);
      setPwd({ currentPassword: '', newPassword: '' });
      setPwdMsg({ tone: 'success', text: 'Mot de passe modifié.' });
    } catch (err) {
      setPwdErrors(err.fieldErrors?.() || {});
      if (err.status !== 422) setPwdMsg({ tone: 'danger', text: err.message });
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 808 }}>
      <div className="stack" style={{ '--gap': '8px' }}>
        <h1 className="h1">Mon profil</h1>
        <p className="lead">{user.email}{user.role === 'admin' ? ' · administrateur' : ''}</p>
      </div>
      <form className="box stack" style={{ '--gap': '20px' }} onSubmit={saveProfile} noValidate>
        <h2 className="h3">Informations</h2>
        {profileMsg && <Alert tone={profileMsg.tone}>{profileMsg.text}</Alert>}
        <FormField label="Nom complet" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} error={profileErrors.name} />
        <FormField label="Filière" value={profile.field} onChange={(e) => setProfile({ ...profile, field: e.target.value })} error={profileErrors.field} />
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>Enregistrer</button>
      </form>
      <form className="box stack" style={{ '--gap': '20px' }} onSubmit={savePassword} noValidate>
        <h2 className="h3">Mot de passe</h2>
        {pwdMsg && <Alert tone={pwdMsg.tone}>{pwdMsg.text}</Alert>}
        <FormField label="Mot de passe actuel" type="password" autoComplete="current-password" value={pwd.currentPassword}
          onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} error={pwdErrors.currentPassword} />
        <FormField label="Nouveau mot de passe" type="password" autoComplete="new-password" value={pwd.newPassword}
          onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} error={pwdErrors.newPassword} help="8 caractères minimum." />
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>Changer le mot de passe</button>
      </form>
    </div>
  );
}
