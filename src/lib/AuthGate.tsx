import { createContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { Button, Label } from '../design-system/components';
import { colors, fonts, space } from '../design-system/tokens';
import { WorldBackground } from '../components/illustrations/WorldBackground';

const key = 'travel-rats.refresh';
const web = Platform.OS === 'web';
const read = async () => web ? sessionStorage.getItem(key) : SecureStore.getItemAsync(key);
async function save(value?: string) {
  if (web) return value ? sessionStorage.setItem(key, value) : sessionStorage.removeItem(key);
  return value ? SecureStore.setItemAsync(key, value) : SecureStore.deleteItemAsync(key);
}

type Session = { accessToken: string; refreshToken: string; expiresIn: number };
export const Auth = createContext({ accessToken: '', logout: () => {} });
class Rejected extends Error {}

async function post(action: string, body: object, token?: string) {
  const base = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '') || (web && __DEV__ ? 'http://localhost:3000' : '');
  if (!base) throw new Error('Configure EXPO_PUBLIC_API_URL com o endereço da API.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(base + '/api/auth/' + action, {
      method: 'POST', signal: controller.signal, body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    }).catch(() => { throw new Error('Não foi possível conectar à API. Tente novamente.'); });
    if (response.status === 429) throw new Error('Aguarde um minuto antes de tentar novamente.');
    if (response.status === 401) throw new Rejected(action === 'login' ? 'E-mail ou senha incorretos.' : 'Não foi possível autenticar. Tente novamente.');
    if (!response.ok) throw new Error('Não foi possível concluir o pedido. Confira os dados e tente novamente.');
    return response;
  } finally { clearTimeout(timeout); }
}

let pending: Promise<Session | null> | undefined;
async function restore() {
  const refreshToken = await read();
  if (!refreshToken) return null;
  try {
    return await startSession('refresh', { refreshToken });
  } catch (error) {
    if (!(error instanceof Rejected)) throw error;
    await save();
    return null;
  }
}
async function startSession(action: 'login' | 'refresh', body: object) {
  const session: Session = await (await post(action, body)).json();
  if (!session.accessToken || !session.refreshToken || !(session.expiresIn > 0)) throw new Error('Sessão inválida.');
  await save(session.refreshToken);
  return session;
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(true);
  const [retry, setRetry] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordInput = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [error, setError] = useState('');
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await task(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Tente novamente.'); }
    finally { setBusy(false); }
  }
  function renew() {
    void run(async () => {
      setRetry(true);
      pending ??= restore().finally(() => { pending = undefined; });
      try { setSession(await pending); }
      catch (error) { setSession(null); throw error; }
      setRetry(false);
    });
  }
  useEffect(() => { renew(); }, []);
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(renew, Math.max(10, session.expiresIn - 60) * 1000);
    return () => clearTimeout(timer);
  }, [session]);
  function logout() {
    const token = session?.accessToken;
    setSession(null);
    setPassword('');
    setEmail('');
    setRetry(false);
    void run(async () => {
      await save();
      if (token) await post('logout', {}, token).catch(() => setError('Você saiu neste aparelho. A API não confirmou o encerramento remoto.'));
    });
  }
  if (session && (!retry || busy)) return <Auth.Provider value={{ accessToken: session.accessToken, logout }}>{children}</Auth.Provider>;
  function login() {
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Digite um e-mail válido.');
    if (!password) return setError('Digite sua senha.');
    void run(async () => {
      setSession(await startSession('login', { email: email.trim(), password }));
      setPassword('');
    });
  }
  const inputStyle = {
    paddingHorizontal: 16, paddingVertical: 11, minHeight: 50, borderRadius: 16, borderWidth: 2, borderColor: colors.violetEdge,
    backgroundColor: colors.surface, color: colors.ink, fontFamily: fonts.body, fontSize: 16,
  };
  return <ScrollView style={{ backgroundColor: '#EAF6FF' }}
    automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
    keyboardDismissMode="on-drag" contentContainerStyle={{ flexGrow: 1 }}>
    <WorldBackground />
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
    <View style={{ width:'100%', maxWidth:440, backgroundColor:colors.canvas, borderRadius:28, borderBottomWidth:5, borderColor:colors.line, alignSelf:'center', padding:24, gap:16 }}>
      <Label variant="title">{retry ? 'Sua sessão' : 'Travel Rats'}</Label>
      {!!error && <Label accessibilityRole="alert" style={{ color:colors.redInk }}>{error}</Label>}
      {busy ? <ActivityIndicator color={colors.violet} /> : retry ? <>
        <Button onPress={renew}>Tentar novamente</Button>
        <Button secondary onPress={logout}>Sair</Button>
      </> : <>
        <View style={{ gap: space.xs }}>
          <Label style={{ fontFamily: fonts.bold }}>E-mail</Label>
          <TextInput accessibilityLabel="E-mail" placeholder="seu@email.com"
            placeholderTextColor={colors.muted} style={inputStyle}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            autoComplete="username" maxLength={254} returnKeyType="next"
            onSubmitEditing={() => passwordInput.current?.focus()}
            value={email} onChangeText={setEmail} />
        </View>
        <View style={{ gap: space.xs }}>
          <Label style={{ fontFamily: fonts.bold }}>Senha</Label>
          <TextInput ref={passwordInput} accessibilityLabel="Senha" placeholder="Digite sua senha"
            placeholderTextColor={colors.muted} style={inputStyle}
            secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="current-password"
            returnKeyType="go" onSubmitEditing={login} value={password} onChangeText={setPassword} />
        </View>
        <Button onPress={login}>Entrar</Button>
      </>}
    </View>
    </SafeAreaView>
  </ScrollView>;
}
