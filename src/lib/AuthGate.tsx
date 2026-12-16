import { createContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, Keyboard, Platform, StyleSheet, ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { Button, Label } from '../design-system/components';
import { colors, fonts, space } from '../design-system/tokens';
import { WorldBackground } from '../components/illustrations/WorldBackground';

const prefillLogin = process.env.EXPO_PUBLIC_PREFILL_LOGIN === 'true';
const initialEmail = __DEV__ && prefillLogin ? process.env.EXPO_PUBLIC_DEBUG_EMAIL ?? '' : '';
const initialPassword = __DEV__ && prefillLogin ? process.env.EXPO_PUBLIC_DEBUG_PASSWORD ?? '' : '';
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
const invalidCredentials = 'E-mail ou senha incorretos.';
const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Tente novamente.';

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
    if (response.status === 401) throw new Rejected(action === 'login' ? invalidCredentials : 'Não foi possível autenticar. Tente novamente.');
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
  const { height } = useWindowDimensions();
  const push = useRef(new Animated.Value(0)).current;
  const zoom = useRef(new Animated.Value(0)).current;
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [transition, setTransition] = useState<'login' | 'logout' | null>(null);
  const transitioning = transition !== null;
  const [busy, setBusy] = useState(true);
  const [retry, setRetry] = useState(false);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState(initialPassword);
  const passwordInput = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [error, setError] = useState('');
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await task(); }
    catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  function renew() {
    zoom.setValue(0);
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
    if (!session || transition === 'logout') return;
    const timer = setTimeout(renew, Math.max(10, session.expiresIn - 60) * 1000);
    return () => clearTimeout(timer);
  }, [session, transition]);
  function logout() {
    if (transitioning) return;
    const token = session?.accessToken;
    push.setValue(token ? 0 : 1);
    zoom.setValue(1);
    setTransition('logout');
    setPassword(initialPassword);
    setEmail(initialEmail);
    setRetry(false);
    void run(async () => {
      const slide = token ? animate(push, 1, 520) : Promise.resolve();
      void slide.then(() => setSession(null));
      try {
        await save();
        if (token) await post('logout', {}, token).catch(() => {
          setError('Você saiu neste aparelho. A API não confirmou o encerramento remoto.');
        });
      } catch {
        setError('Não foi possível apagar a sessão salva neste aparelho.');
      } finally {
        await slide;
        await animateGlobe(false);
        setTransition(null);
      }
    });
  }
  function animateGlobe(entering: boolean) {
    return animate(zoom, entering ? 1 : 0, entering ? 550 : 350);
  }
  async function animate(value: Animated.Value, toValue: number, duration: number) {
    const reduced = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    await new Promise<void>(resolve => {
      Animated.timing(value, {
        toValue,
        duration: reduced ? 0 : duration,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: !web,
      }).start(() => resolve());
    });
  }
  function login() {
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Digite um e-mail válido.');
    if (!password) return setError('Digite sua senha.');
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
    push.setValue(1);
    setTransition('login');
    void run(async () => {
      const expansion = animateGlobe(true);
      try {
        const next = await startSession('login', { email: email.trim(), password });
        await expansion;
        setSession(next);
        setPassword('');
        await animate(push, 0, 520);
      } catch (error) {
        await expansion;
        setError(errorMessage(error));
        await animateGlobe(false);
      } finally {
        setTransition(null);
      }
    });
  }
  const inputStyle = {
    paddingHorizontal: 16, paddingVertical: 11, minHeight: 50, borderRadius: 16, borderWidth: 2, borderColor: colors.violetEdge,
    backgroundColor: colors.surface, color: colors.ink, fontFamily: fonts.body, fontSize: 16,
  };
  const showApp = session && (!retry || busy);
  return <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#EAF6FF' }}>
    {showApp && <Animated.View pointerEvents={transitioning ? 'none' : 'auto'} accessibilityElementsHidden={transitioning}
      style={[StyleSheet.absoluteFill, transitioning && { transform: [{ translateY: Animated.multiply(push, height) }] }]}>
      <Auth.Provider value={{ accessToken: session.accessToken, logout }}>{children}</Auth.Provider>
    </Animated.View>}
    {(!showApp || transitioning) && <Animated.View style={[StyleSheet.absoluteFill, { overflow: "hidden" }, transitioning && {
      transform: [{ translateY: push.interpolate({ inputRange: [0, 1], outputRange: [-height, 0] }) }],
    }]}>
    <ScrollView ref={scroll} scrollEnabled={!transitioning} pointerEvents={transitioning ? 'none' : 'auto'}
      accessibilityElementsHidden={transitioning} importantForAccessibility={transitioning ? 'no-hide-descendants' : 'auto'}
      automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag" contentContainerStyle={{ flexGrow: 1 }}>
      <WorldBackground zoom={zoom} />
      <Animated.View style={{
        opacity: zoom.interpolate({ inputRange: [0, 0.45, 1], outputRange: [1, 0, 0] }),
        transform: [{ translateY: Animated.multiply(zoom, 80) }],
      }}>
        <SafeAreaView edges={['bottom', 'left', 'right']} style={{ paddingHorizontal: 16, paddingBottom: 24 }}>
        <View style={{ width:'100%', maxWidth:440, backgroundColor:colors.canvas, borderRadius:28, borderBottomWidth:5, borderColor:colors.line, alignSelf:'center', padding:24, gap:16 }}>
          <View>
            <Label variant="title">{retry ? 'Sua sessão' : 'Travel Rats'}</Label>
            {error ? (
              <Label variant="small" accessibilityRole="alert" style={{ color: colors.redInk }}>{error}</Label>
            ) : !retry && (
              <Label variant="small" accessible={false} aria-hidden style={{ opacity: 0 }}>{invalidCredentials}</Label>
            )}
          </View>
          {busy && !transitioning ? <ActivityIndicator color={colors.violet} /> : retry ? <>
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
      </Animated.View>
    </ScrollView>
    {transitioning && <Animated.View style={[StyleSheet.absoluteFill, {
      alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(42,35,83,0.16)',
      opacity: zoom.interpolate({ inputRange: [0, 0.45, 0.9], outputRange: [0, 0, 1], extrapolate: 'clamp' }),
    }]}>
      <View style={{ padding: 18, borderRadius: 48, backgroundColor: colors.canvas }}>
        <ActivityIndicator size="large" color={colors.violet} accessibilityLabel={transition === 'logout' ? 'Saindo' : 'Entrando'} />
      </View>
    </Animated.View>}
    </Animated.View>}
  </View>;
}
