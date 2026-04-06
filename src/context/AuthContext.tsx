import {
  signOut as firebaseSignOut,
  onAuthStateChanged,
  signInWithPopup,
} from 'firebase/auth';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { firebaseAuth, googleProvider } from '../config/fireBase';
import type { AuthState } from '../types/auth';

interface AuthContextValue extends AuthState {
  signWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    error: null,
    loading: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (user) => {
        if (user) {
          setAuthState({
            user: {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
            },
            error: null,
            loading: false,
          });
        } else {
          setAuthState({
            user: null,
            error: null,
            loading: false,
          });
        }
      },
      (error) => {
        console.error('Erro na autenticação:');
        setAuthState({ user: null, error: error.message, loading: false });
      },
    );

    return () => unsubscribe();
  }, []);

  const signWithGoogle = async (): Promise<void> => {
    try {
      setAuthState((prev) => ({ ...prev, loading: true }));

      const result = await signInWithPopup(firebaseAuth, googleProvider);

      setAuthState({
        user: result.user,
        error: null,
        loading: false,
      });
    } catch (err) {
      setAuthState({
        user: null,
        error: 'Erro ao autenticar com Google',
        loading: false,
      });
    }
  };

  const signOut = async (): Promise<void> => {
    try {
      await firebaseSignOut(firebaseAuth);

      setAuthState({
        user: null,
        error: null,
        loading: false,
      });
    } catch (err) {
      setAuthState((prev) => ({
        ...prev,
        error: 'Erro ao fazer logout',
      }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        signWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }

  return context;
};
