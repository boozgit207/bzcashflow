'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@/lib/theme-context';
import { saveUser, getSettings, saveSettings } from '@/lib/storage';
import { User, AppSettings } from '@/types';
import { User as UserIcon, Lock, Bell, Moon, Sun, Globe, Save, LogOut, Shield, Camera } from 'lucide-react';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'system',
    biometricEnabled: false,
    notificationsEnabled: true,
    language: 'fr',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    preferredCurrency: 'XAF' as 'XAF' | 'XOF',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        preferredCurrency: user.preferredCurrency,
      });
      const currentSettings = getSettings();
      setSettings(currentSettings);
      // Sync with theme context
      setTheme(currentSettings.theme);
    }
  }, [user, setTheme]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSaving(true);

    try {
      const updatedUser: User = {
        ...user,
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        preferredCurrency: profileData.preferredCurrency,
      };
      saveUser(updatedUser);
      // Force reload to update auth context
      window.location.reload();
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSettings = () => {
    saveSettings(settings);
    // Apply theme change via context
    setTheme(settings.theme);
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setIsSaving(true);

    try {
      const { hashPassword, verifyPassword } = await import('@/lib/auth');
      const isValid = await verifyPassword(passwordData.currentPassword, user!.passwordHash);
      
      if (!isValid) {
        alert('Mot de passe actuel incorrect');
        setIsSaving(false);
        return;
      }

      const newPasswordHash = await hashPassword(passwordData.newPassword);
      const updatedUser: User = {
        ...user!,
        passwordHash: newPasswordHash,
      };
      saveUser(updatedUser);
      
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setShowPasswordFields(false);
      alert('Mot de passe modifié avec succès');
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Erreur lors du changement de mot de passe');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Paramètres</h2>
          <p className="text-muted-foreground">Gérez votre profil et vos préférences</p>
        </div>
      </div>

      {/* Profile Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
          <UserIcon className="w-5 h-5" />
          Profil
        </h3>

        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-white text-2xl font-semibold">
            {user.firstName[0]}{user.lastName[0]}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors">
            <Camera className="w-4 h-4" />
            <span>Changer la photo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Prénom
            </label>
            <input
              type="text"
              value={profileData.firstName}
              onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Nom
            </label>
            <input
              type="text"
              value={profileData.lastName}
              onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Email
            </label>
            <input
              type="email"
              value={profileData.email}
              onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Devise préférée
            </label>
            <select
              value={profileData.preferredCurrency}
              onChange={(e) => setProfileData({ ...profileData, preferredCurrency: e.target.value as 'XAF' | 'XOF' })}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="XAF">XAF (Franc CFA BEAC)</option>
              <option value="XOF">XOF (Franc CFA BCEAO)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
          </button>
        </div>
      </div>

      {/* Security Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Sécurité
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div>
              <p className="font-medium text-foreground">Mot de passe</p>
              <p className="text-sm text-muted-foreground">Dernier changement: {user.createdAt.toLocaleDateString('fr-FR')}</p>
            </div>
            <button
              onClick={() => setShowPasswordFields(!showPasswordFields)}
              className="px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
            >
              Modifier
            </button>
          </div>

          {showPasswordFields && (
            <div className="space-y-4 p-4 bg-muted rounded-xl">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Mot de passe actuel
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Confirmer le mot de passe
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handlePasswordChange}
                  disabled={isSaving}
                  className="flex-1 bg-primary text-white px-4 py-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {isSaving ? 'Modification...' : 'Changer le mot de passe'}
                </button>
                <button
                  onClick={() => {
                    setShowPasswordFields(false);
                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  }}
                  className="flex-1 px-4 py-2 rounded-xl border border-border text-foreground hover:bg-muted transition-colors"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div>
              <p className="font-medium text-foreground flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Authentification biométrique
              </p>
              <p className="text-sm text-muted-foreground">Utilisez votre empreinte ou visage pour vous connecter</p>
            </div>
            <button
              onClick={() => setSettings({ ...settings, biometricEnabled: !settings.biometricEnabled })}
              className={`w-12 h-6 rounded-full transition-colors ${
                settings.biometricEnabled ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.biometricEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
          <Globe className="w-5 h-5" />
          Préférences
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div>
              <p className="font-medium text-foreground">Thème</p>
              <p className="text-sm text-muted-foreground">Clair, sombre ou automatique</p>
            </div>
            <select
              value={settings.theme}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value as 'light' | 'dark' | 'system' })}
              className="px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
              <option value="system">Automatique</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div>
              <p className="font-medium text-foreground flex items-center gap-2">
                <Bell className="w-4 h-4" />
                Notifications
              </p>
              <p className="text-sm text-muted-foreground">Recevoir des alertes et rappels</p>
            </div>
            <button
              onClick={() => setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
              className={`w-12 h-6 rounded-full transition-colors ${
                settings.notificationsEnabled ? 'bg-primary' : 'bg-muted'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted rounded-xl">
            <div>
              <p className="font-medium text-foreground">Langue</p>
              <p className="text-sm text-muted-foreground">Langue de l'interface</p>
            </div>
            <select
              value={settings.language}
              onChange={(e) => setSettings({ ...settings, language: e.target.value as 'fr' | 'en' })}
              className="px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSaveSettings}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-xl hover:opacity-90 transition-opacity"
          >
            <Save className="w-4 h-4" />
            <span>Enregistrer</span>
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-card rounded-2xl border border-red-200 dark:border-red-900 p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-red-500 mb-4">Zone de danger</h3>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
}
