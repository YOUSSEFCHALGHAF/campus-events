import { useState } from 'react';
import { updateProfile, changePassword } from '../api/me';
import { useAuth } from '../hooks/useAuth';
import FormField from '../components/FormField';
import { FIELDS_OF_STUDY, fieldErrors } from '../utils/format';

// F12 (souhaitée) : consulter et modifier son profil, changer de mot de passe
export default function Profile() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({ name: user.name, field: user.field || '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileMsg, setProfileMsg] = useState('');

  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwdErrors, setPwdErrors] = useState({});
  const [pwdMsg, setPwdMsg] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileErrors({});
    setProfileMsg('');
    try {
      const { user: updated } = await updateProfile(profile);
      updateUser(updated); // le nom change aussi dans la barre de navigation
      setProfileMsg('Profil enregistré.');
    } catch (err) {
      setProfileErrors(fieldErrors(err.errors));
      if (err.status !== 422) setProfileMsg(err.message);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwdErrors({});
    setPwdMsg('');
    if (pwd.newPassword !== pwd.confirm) {
      setPwdErrors({ confirm: 'Les deux mots de passe ne sont pas identiques' });
      return;
    }
    try {
      await changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
      setPwdMsg('Mot de passe modifié.');
    } catch (err) {
      setPwdErrors(fieldErrors(err.errors));
      if (err.status !== 422) setPwdMsg(err.message);
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Mon profil</h1>
        <p className="muted">{user.email} · {user.role === 'admin' ? 'Administrateur' : 'Étudiant'}</p>
      </div>
      <div className="two-cols">
        <form className="card form" onSubmit={saveProfile} noValidate>
          <h2>Informations</h2>
          <FormField id="name" label="Nom complet" value={profile.name} error={profileErrors.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <FormField id="field" label="Filière" as="select" value={profile.field} error={profileErrors.field}
            onChange={(e) => setProfile({ ...profile, field: e.target.value })}>
            <option value="">Non renseignée</option>
            {FIELDS_OF_STUDY.map((f) => <option key={f} value={f}>{f}</option>)}
          </FormField>
          {profileMsg && <p className="small" role="status">{profileMsg}</p>}
          <button type="submit" className="btn btn-primary">Enregistrer</button>
        </form>

        <form className="card form" onSubmit={savePassword} noValidate>
          <h2>Mot de passe</h2>
          <FormField id="currentPassword" label="Mot de passe actuel" type="password" autoComplete="current-password"
            value={pwd.currentPassword} error={pwdErrors.currentPassword}
            onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
          <FormField id="newPassword" label="Nouveau mot de passe" type="password" autoComplete="new-password"
            hint="8 caractères minimum" value={pwd.newPassword} error={pwdErrors.newPassword}
            onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
          <FormField id="confirm" label="Confirmer le nouveau mot de passe" type="password" autoComplete="new-password"
            value={pwd.confirm} error={pwdErrors.confirm}
            onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} />
          {pwdMsg && <p className="small" role="status">{pwdMsg}</p>}
          <button type="submit" className="btn btn-primary">Changer le mot de passe</button>
        </form>
      </div>
    </>
  );
}
