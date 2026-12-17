import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';
import { validateEmail, validatePassword } from '@/utils/validators';
import { useShallow } from 'zustand/react/shallow';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const { login, status, error, clearError } = useAuthStore(
    useShallow((s) => ({
      login: s.login,
      status: s.status,
      error: s.error,
      clearError: s.clearError,
    })),
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);
    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      return;
    }

    await login(email, password);
  };

  return (
    <AppLayout scrollable contentStyle={styles.container}>
      <View style={styles.hero}>
        <AppText style={styles.emoji}>🍳</AppText>
        <AppText variant="h1">CookNote</AppText>
        <AppText muted style={styles.subtitle}>
          Recettes étudiantes, liste de courses et carnet 100 % hors-ligne.
        </AppText>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <AppText variant="h2" style={styles.cardTitle}>
          Connexion
        </AppText>

        <AppInput
          label="Adresse email"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError(null);
            if (error) clearError();
          }}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="etudiant@universite.fr"
          error={emailError}
        />

        <AppInput
          label="Mot de passe"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setPasswordError(null);
            if (error) clearError();
          }}
          secureTextEntry={!showPassword}
          placeholder="Au moins 8 caractères"
          error={passwordError}
          rightAccessory={
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              hitSlop={8}
            >
              <AppText variant="caption" bold color={theme.colors.primary}>
                {showPassword ? 'Masquer' : 'Afficher'}
              </AppText>
            </Pressable>
          }
        />

        {error ? (
          <AppText color={theme.colors.danger} style={styles.authError}>
            {error}
          </AppText>
        ) : null}

        <AppButton
          title="Se connecter"
          onPress={handleSubmit}
          loading={status === 'loading'}
          style={styles.submitBtn}
        />

        <AppButton
          title="Créer un compte"
          variant="ghost"
          onPress={() => {
            clearError();
            navigation.navigate('Register');
          }}
          style={styles.linkBtn}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 6,
  },
  card: {
    padding: 20,
    borderWidth: 1,
  },
  cardTitle: {
    marginBottom: 16,
  },
  authError: {
    marginBottom: 12,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 4,
  },
  linkBtn: {
    marginTop: 8,
  },
});
