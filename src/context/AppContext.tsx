import { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { fetchApi } from '../services/api';
import { supabase } from '../services/supabase';

export interface Post {
  id: string;
  channel: string;
  parent_id: string | null;
  author_id?: string | null;
  author_name: string;
  content: string;
  created_at: string;
  og_url?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
}

export interface Me {
  id: string;
  email: string | null;
  displayName: string;
  avatarUrl: string | null;
  roles: { id: string; name: string; color: string | null; position: number }[];
  permissions: string[];
  subscriptionExpiresAt: string | null;
}

type CheckoutStatus = 'idle' | 'waiting' | 'done' | 'cancelled';

export const CHANNELS = [
  { id: 'general', name: '# geral' },
  { id: 'lineart', name: '# lineart' },
  { id: 'colors', name: '# colors' },
  { id: 'sketches', name: '# sketches' },
];

interface AppContextData {
  // auth
  me: Me | null;
  isAuthenticating: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  can: (permission: string) => boolean;
  canEdit: (post: Post) => boolean;
  canDelete: (post: Post) => boolean;
  startCheckout: (plan: 'monthly' | 'yearly') => Promise<void>;
  checkoutStatus: CheckoutStatus;
  // navegação / dados
  selectedChannel: string;
  setSelectedChannel: (channel: string) => void;
  posts: Post[];
  selectedPostId: string | null;
  selectedPost: Post | null;
  setSelectedPost: (post: Post | null) => void;
  comments: Post[];
  isCreatingPost: boolean;
  setIsCreatingPost: (creating: boolean) => void;
  // ações
  createPostOrComment: (content: string) => Promise<void>;
  handleEdit: (post: Post) => Promise<void>;
  handleDelete: (postId: string) => Promise<void>;
}

const AppContext = createContext<AppContextData>({} as AppContextData);

/**
 * Rotas do fórum:
 *   /c/:channel              -> lista do canal
 *   /c/:channel/novo         -> criando post
 *   /c/:channel/p/:postId    -> post aberto (URL compartilhável)
 */
function parseForumPath(pathname: string) {
  const m = pathname.match(/^\/c\/([^/]+)(?:\/(novo)|\/p\/([^/]+))?\/?$/);
  return {
    channel: m ? decodeURIComponent(m[1]) : 'general',
    isCreating: m?.[2] === 'novo',
    postId: m?.[3] ?? null,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const {
    channel: selectedChannel,
    isCreating: isCreatingPost,
    postId: selectedPostId,
  } = useMemo(() => parseForumPath(pathname), [pathname]);

  const [posts, setPosts] = useState<Post[]>([]);
  const [fetchedPost, setFetchedPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Post[]>([]);

  // ---------- Auth (Supabase + Google) ----------
  const [session, setSession] = useState<Session | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [meLoaded, setMeLoaded] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionReady(true);
    });

    // Não chame métodos do supabase aqui dentro; só atualize o estado
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Busca cargos/permissões quando o usuário muda (não a cada renovação de token)
  // const userId = session?.user.id ?? null;
  // useEffect(() => {
  //   if (!userId) {
  //     setMe(null);
  //     setMeLoaded(true);
  //     return;
  //   }

  //   let cancelled = false;
  //   setMeLoaded(false);

  //   fetchApi('/me')
  //     .then(async (res) => {
  //       if (cancelled) return;
  //       setMe(res.ok ? ((await res.json()) as Me) : null);
  //     })
  //     .catch(() => {
  //       if (!cancelled) setMe(null);
  //     })
  //     .finally(() => {
  //       if (!cancelled) setMeLoaded(true);
  //     });

  //   return () => {
  //     cancelled = true;
  //   };
  // }, [userId]);


  const userId = session?.user.id ?? null;

  const refreshMe = useCallback(async () => {
    const res = await fetchApi('/me');
    const data = res.ok ? ((await res.json()) as Me) : null;
    setMe(data);
    return data;
  }, []);

  useEffect(() => {
    if (!userId) {
      setMe(null);
      setMeLoaded(true);
      return;
    }

    let cancelled = false;
    setMeLoaded(false);

    refreshMe()
      .catch(() => {
        if (!cancelled) setMe(null);
      })
      .finally(() => {
        if (!cancelled) setMeLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, refreshMe]);

  // ---------- Pagamento ----------
  const [checkoutStatus, setCheckoutStatus] = useState<CheckoutStatus>('idle');

  const startCheckout = async (plan: 'monthly' | 'yearly') => {
    // guarda a expiração atual para saber, na volta, se o pagamento já foi contabilizado
    sessionStorage.setItem('expiry_before', me?.subscriptionExpiresAt ?? '');

    const res = await fetchApi('/billing/checkout', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();

    if (!res.ok || !data.url) {
      alert(data.error || 'Não foi possível iniciar o pagamento.');
      return;
    }
    window.location.href = data.url;
  };

  // Volta do Stripe: lê ?checkout=success|cancel e limpa o parâmetro da URL
  useEffect(() => {
    const result = new URLSearchParams(search).get('checkout');
    if (!result) return;
    navigate(pathname, { replace: true });
    setCheckoutStatus(result === 'success' ? 'waiting' : result === 'cancel' ? 'cancelled' : 'idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // O webhook pode chegar depois do redirect: consulta o /me até a assinatura mudar
  useEffect(() => {
    if (checkoutStatus !== 'waiting') return;

    let attempts = 0;
    const timer = setInterval(async () => {
      attempts++;
      const data = await refreshMe().catch(() => null);
      const before = sessionStorage.getItem('expiry_before') || null;

      if (data?.subscriptionExpiresAt && data.subscriptionExpiresAt !== before) {
        setCheckoutStatus('done');
      } else if (attempts >= 40) {
        setCheckoutStatus('idle'); // ~2 minutos sem confirmação
      }
    }, 3000);

    return () => clearInterval(timer);
  }, [checkoutStatus, refreshMe]);




  // ...................................................................

  const isAuthenticating = !sessionReady || (!!userId && !meLoaded);

  const signInWithGoogle = async () => {
    // Volta para a mesma página (ex.: o post que a pessoa estava lendo)
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href },
    });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setMe(null);
  };

  const can = useCallback(
    (permission: string) =>
      !!me && (me.permissions.includes('*') || me.permissions.includes(permission)),
    [me]
  );

  const canEdit = (post: Post) =>
    can('post.edit_any') || (!!me && post.author_id === me.id && can('post.edit_own'));

  const canDelete = (post: Post) =>
    can('post.delete_any') || (!!me && post.author_id === me.id && can('post.delete_own'));

  // ---------- Carregamento de dados ----------
  const loadPosts = useCallback(async (channelId: string) => {
    const res = await fetchApi(`/posts?channel=${encodeURIComponent(channelId)}`);
    return res.ok ? ((await res.json()) as Post[]) : null;
  }, []);

  const loadComments = useCallback(async (postId: string) => {
    const res = await fetchApi(`/posts/${postId}/comments`);
    return res.ok ? ((await res.json()) as Post[]) : null;
  }, []);

  const refreshPosts = useCallback(async () => {
    const data = await loadPosts(selectedChannel);
    if (data) setPosts(data);
  }, [loadPosts, selectedChannel]);

  const refreshComments = useCallback(async () => {
    if (!selectedPostId) return;
    const data = await loadComments(selectedPostId);
    if (data) setComments(data);
  }, [loadComments, selectedPostId]);

  const refreshPost = useCallback(async () => {
    if (!selectedPostId) return;
    const res = await fetchApi(`/posts/${selectedPostId}`);
    if (res.ok) setFetchedPost((await res.json()) as Post);
  }, [selectedPostId]);

  // Usa o post da lista (abertura instantânea) ou o buscado por ID (link direto)
  const selectedPost = useMemo(() => {
    if (!selectedPostId) return null;
    return (
      posts.find((p) => p.id === selectedPostId) ??
      (fetchedPost?.id === selectedPostId ? fetchedPost : null)
    );
  }, [selectedPostId, posts, fetchedPost]);

  // Lista de posts: recarrega ao trocar de canal
  useEffect(() => {
    let cancelled = false;
    setPosts([]);
    loadPosts(selectedChannel).then((data) => {
      if (!cancelled && data) setPosts(data);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedChannel, loadPosts]);

  // Post aberto: busca por ID e corrige URLs inconsistentes
  useEffect(() => {
    if (!selectedPostId) return;
    let cancelled = false;

    (async () => {
      const res = await fetchApi(`/posts/${selectedPostId}`);
      if (cancelled) return;

      if (!res.ok) {
        navigate(`/c/${selectedChannel}`, { replace: true });
        return;
      }

      const data = (await res.json()) as Post;
      if (cancelled) return;

      if (data.parent_id) {
        navigate(`/c/${data.channel}/p/${data.parent_id}`, { replace: true });
        return;
      }
      if (data.channel !== selectedChannel) {
        navigate(`/c/${data.channel}/p/${data.id}`, { replace: true });
        return;
      }

      setFetchedPost(data);
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedPostId, selectedChannel, navigate]);

  // Comentários do post aberto
  useEffect(() => {
    setComments([]);
    if (!selectedPostId) return;
    let cancelled = false;
    loadComments(selectedPostId).then((data) => {
      if (!cancelled && data) setComments(data);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedPostId, loadComments]);

  // ---------- Navegação ----------
  const setSelectedChannel = (channelId: string) => navigate(`/c/${channelId}`);

  const setSelectedPost = (post: Post | null) => {
    navigate(post ? `/c/${post.channel}/p/${post.id}` : `/c/${selectedChannel}`);
  };

  const setIsCreatingPost = (creating: boolean) => {
    if (creating) navigate(`/c/${selectedChannel}/novo`);
    else if (isCreatingPost) navigate(`/c/${selectedChannel}`);
  };

  // ---------- Ações ----------
  const createPostOrComment = async (content: string) => {
    const payload: Record<string, unknown> = {
      content,
      channel: selectedChannel,
    };

    if (selectedPostId) {
      payload.parent_id = selectedPostId;
    }

    try {
      const response = await fetchApi('/posts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || errorData.message || 'Erro ao publicar.');
        return;
      }

      if (selectedPostId) {
        await refreshComments();
      } else {
        navigate(`/c/${selectedChannel}`);
        await refreshPosts();
      }
    } catch (error) {
      console.error('Erro ao enviar post:', error);
    }
  };

  const handleEdit = async (post: Post) => {
    const newContent = prompt('Edite seu post:', post.content);
    if (!newContent || newContent.trim() === '' || newContent === post.content) return;

    const res = await fetchApi(`/posts/${post.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ content: newContent.trim() }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.error || 'Você não pode editar esta publicação.');
      return;
    }

    await refreshPosts();
    if (selectedPostId) {
      await Promise.all([refreshPost(), refreshComments()]);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Tem certeza que deseja deletar o post?')) return;

    const res = await fetchApi(`/posts/${postId}`, { method: 'DELETE' });

    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.error || 'Você não pode excluir esta publicação.');
      return;
    }

    if (selectedPostId === postId) {
      navigate(`/c/${selectedChannel}`, { replace: true });
      await refreshPosts();
    } else if (selectedPostId) {
      await refreshComments();
    } else {
      await refreshPosts();
    }
  };

  return (
    <AppContext.Provider
      value={{
        me,
        isAuthenticating,
        signInWithGoogle,
        signOut,
        can,
        canEdit,
        canDelete,
        selectedChannel,
        setSelectedChannel,
        posts,
        selectedPostId,
        selectedPost,
        setSelectedPost,
        comments,
        isCreatingPost,
        setIsCreatingPost,
        createPostOrComment,
        handleEdit,
        handleDelete,
        startCheckout,
        checkoutStatus
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
