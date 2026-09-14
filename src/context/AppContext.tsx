import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { fetchApi } from '../services/api.js';

export interface Post {
  id: string;
  channel: string;
  parent_id: string | null;
  author_name: string;
  content: string;
  created_at: string;
  og_url?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;
}

export const CHANNELS = [
  { id: 'general', name: '# geral' },
  { id: 'lineart', name: '# lineart' },
  { id: 'colors', name: '# colors' },
  { id: 'sketches', name: '# sketches' },
];

interface AppContextData {
  isAdmin: boolean;
  // login: (token: string) => void;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  selectedChannel: string;
  setSelectedChannel: (channel: string) => void;
  posts: Post[];
  selectedPost: Post | null;
  setSelectedPost: (post: Post | null) => void;
  comments: Post[];
  isCreatingPost: boolean;
  setIsCreatingPost: (creating: boolean) => void;
  createPostOrComment: (content: string, authorName: string) => Promise<void>;
  handleEdit: (post: Post) => Promise<void>;
  handleDelete: (postId: string) => Promise<void>;
  isGuest: boolean;
  setIsGuest: (isGuest: boolean) => void;
}

const AppContext = createContext<AppContextData>({} as AppContextData);

export function AppProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return !!localStorage.getItem('admin_token');
  });

  const [selectedChannel, setSelectedChannel] = useState('general');
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Post[]>([]);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [isGuest, setIsGuest] = useState(false);

  const login = async (email: string, password: string) => {
    try {
      const response = await fetchApi('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem('admin_token', data.token);
        setIsAdmin(true);
        return true;
      } else {
        alert(data.error || 'Credenciais inválidas.');
        return false;
      }
    } catch (err) {
      console.error('Erro no login:', err);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setIsAdmin(false);
  };

  const fetchPosts = async (channelId: string) => {
    const res = await fetchApi(`/posts?channel=${channelId}`);
    if (res.ok) {
      const data = await res.json();
      setPosts(data);
    }
  };

  const fetchComments = async (postId: string) => {
    const res = await fetchApi(`/posts/${postId}/comments`);
    if (res.ok) {
      const data = await res.json();
      setComments(data);
    }
  };

  useEffect(() => {
    fetchPosts(selectedChannel);
    setSelectedPost(null);
    setIsCreatingPost(false);
  }, [selectedChannel]);

  useEffect(() => {
    if (selectedPost) {
      fetchComments(selectedPost.id);
      setIsCreatingPost(false);
    }
  }, [selectedPost]);

  const createPostOrComment = async (content: string, authorName: string) => {
    // 1. Monta o payload respeitando o schema do Zod do backend
    const payload: Record<string, any> = {
      content,
      author_name: authorName || 'Anônimo',
      channel: selectedChannel,
    };

    // Se estiver comentando dentro de um post aberto, anexa o parent_id
    if (selectedPost?.id) {
      payload.parent_id = selectedPost.id;
    }

    try {
      // 2. Usa a fetchApi para garantir que o token seja enviado e tratado
      const response = await fetchApi('/posts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || errorData.message || 'Erro ao publicar.');
        return;
      }

      // 3. Atualiza os dados na tela
      if (selectedPost) {
        await fetchComments(selectedPost.id);
      } else {
        setIsCreatingPost(false);
        await fetchPosts(selectedChannel);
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
      alert(errorData.error || 'Apenas o administrador pode editar publicações.');
      return;
    }

    if (selectedPost?.id === post.id) {
      setSelectedPost((prev) => (prev ? { ...prev, content: newContent.trim() } : null));
    } else if (selectedPost) {
      fetchComments(selectedPost.id);
    } else {
      fetchPosts(selectedChannel);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Tem certeza que deseja deletar o post?')) return;

    const res = await fetchApi(`/posts/${postId}`, { method: 'DELETE' });

    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.error || 'Apenas o administrador pode excluir publicações.');
      return;
    }

    if (selectedPost?.id === postId) {
      setSelectedPost(null);
      fetchPosts(selectedChannel);
    } else if (selectedPost) {
      fetchComments(selectedPost.id);
    } else {
      fetchPosts(selectedChannel);
    }
  };

  return (
    <AppContext.Provider
      value={{
        isAdmin,
        login,
        logout,
        selectedChannel,
        setSelectedChannel,
        posts,
        selectedPost,
        setSelectedPost,
        comments,
        isCreatingPost,
        setIsCreatingPost,
        createPostOrComment,
        handleEdit,
        handleDelete,
        isGuest,
        setIsGuest
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);