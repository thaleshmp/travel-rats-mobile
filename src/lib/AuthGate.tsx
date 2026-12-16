import { createContext, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { Button, Label } from '../design-system/components';
import { colors } from '../design-system/tokens';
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
    if (response.status === 401) throw new Rejected(action === 'verify' ? 'Código inválido ou expirado.' : 'Não foi possível autenticar. Tente novamente.');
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
async function startSession(action: 'verify' | 'refresh', body: object) {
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
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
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
    setSent(false);
    setCode('');
    setEmail('');
    setRetry(false);
    void run(async () => {
      await save();
      if (token) await post('logout', {}, token).catch(() => setError('Você saiu neste aparelho. A API não confirmou o encerramento remoto.'));
    });
  }
  if (session && (!retry || busy)) return <Auth.Provider value={{ accessToken: session.accessToken, logout }}>{children}</Auth.Provider>;
  function send() {
    void run(async () => {
      await post('request', { email: email.trim() });
      setCode('');
      setSent(true);
    });
  }
  function verify() {
    void run(async () => {
      setSession(await startSession('verify', { email: email.trim(), code }));
      setCode('');
      setSent(false);
    });
  }
  return <ScrollView style={{ backgroundColor: '#EAF6FF' }}
    automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
    keyboardDismissMode="on-drag" contentContainerStyle={{ flexGrow: 1 }}>
    <WorldBackground />
    <SafeAreaView edges={['bottom', 'left', 'right']} style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
    <View style={{ width:'100%', maxWidth:440, backgroundColor:colors.canvas, borderRadius:28, borderBottomWidth:5, borderColor:colors.line, alignSelf:'center', padding:24, gap:16 }}>
      <Label variant="title">{retry ? 'Sua sessão' : sent ? 'Confira seu e-mail' : 'Travel Rats'}</Label>
      {!!error && <Label accessibilityRole="alert" style={{ color:colors.redInk }}>{error}</Label>}
      {busy ? <ActivityIndicator color={colors.violet} /> : retry ? <>
        <Button onPress={renew}>Tentar novamente</Button>
        <Button secondary onPress={logout}>Sair</Button>
      </> : <>
        <Label>{sent ? 'Digite o código enviado para ' + email.trim() : 'Use seu e-mail para entrar ou criar sua conta.'}</Label>
        <TextInput key={String(sent)} accessibilityLabel={sent ? 'Código' : 'E-mail'} placeholder={sent ? 'Código' : 'seu@email.com'}
          keyboardType={sent ? 'number-pad' : 'email-address'} autoCapitalize="none" autoCorrect={false}
          textContentType={sent ? 'oneTimeCode' : 'emailAddress'} maxLength={sent ? 10 : 254}
          value={sent ? code : email} onChangeText={sent ? value => setCode(value.replace(/\D/g,'')) : setEmail}
          style={{ padding:16, borderRadius:16, borderWidth:2, borderColor:colors.violetEdge, color:colors.ink, fontSize:18 }} />
        <Button onPress={sent ? verify : send}>{sent ? 'Entrar' : 'Receber código'}</Button>
        {sent && <><Button secondary onPress={send}>Reenviar código</Button><Button secondary onPress={() => { setSent(false); setError(''); }}>Trocar e-mail</Button></>}
      </>}
    </View>
    </SafeAreaView>
  </ScrollView>;
}
