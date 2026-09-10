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

  // const login = (token: string) => {
  //   localStorage.setItem('admin_token', token);
  //   setIsAdmin(true);
  // };

const login = async (email: string, password: string) => {
  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/posts`.replace('/posts', '/login'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.token) {
      // 1. Grava o token retornado na chave 'admin_token'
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

  // const createPostOrComment = async (content: string, authorName: string) => {
  //   const payload = {
  //     content,
  //     author_name: authorName || 'Anônimo',
  //     channel: selectedChannel,
  //     parent_id: selectedPost ? selectedPost.id : undefined,
  //   };

  //   const res = await fetchApi('/posts', {
  //     method: 'POST',
  //     body: JSON.stringify(payload),
  //   });

  //   if (!res.ok) {
  //     const errorData = await res.json();
  //     alert(errorData.error || 'Erro ao publicar.');
  //     return;
  //   }

  //   if (selectedPost) {
  //     fetchComments(selectedPost.id);
  //   } else {
  //     setIsCreatingPost(false);
  //     fetchPosts(selectedChannel);
  //   }
  // };

  // const createPostOrComment = async (content: string, channel: string = 'general', parentId?: string) => {
  //   // 1. Resgata o token do localStorage
  //   const token = localStorage.getItem('admin_token');

  //   if (!token) {
  //     alert('Sessão inválida ou expirada. Faça login novamente.');
  //     return;
  //   }

  //   try {
  //     const response = await fetch(`${import.meta.env.VITE_API_URL}/posts`, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         // 2. OBRIGATÓRIO: Anexa o Bearer token para o Fastify liberar a escrita
  //         'Authorization': `Bearer ${token}`,
  //       },
  //       body: JSON.stringify({
  //         content,
  //         channel,
  //         parent_id: parentId ?? null,
  //       }),
  //     });

  //     if (!response.ok) {
  //       const errorData = await response.json();
  //       alert(errorData.error || 'Erro ao publicar post.');
  //       return;
  //     }

  //     const newPost = await response.json();

  //     // 3. Atualiza o estado da lista local de posts
  //     if (parentId) {
  //       // Se for comentário, re-carrega ou atualiza os comentários do post
  //       fetchComments(parentId);
  //     } else {
  //       setPosts((prevPosts) => [newPost, ...prevPosts]);
  //     }
  //   } catch (error) {
  //     console.error('Erro ao enviar post:', error);
  //   }
  // };

const createPostOrComment = async (content: string, channel: string = 'general', parentId?: string) => {
  // 1. Resgata o token do localStorage
  const token = localStorage.getItem('admin_token');

  if (!token) {
    alert('Sessão inválida ou expirada. Faça login novamente.');
    return;
  }

  // 2. Monta o payload dinamicamente
  const payload: Record<string, any> = {
    content,
    channel,
  };

  // Só insere o parent_id se ele realmente existir e não for uma string vazia
  if (parentId && parentId.trim() !== '') {
    payload.parent_id = parentId;
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(payload), // 👈 Envia apenas propriedades válidas (sem null)
    });

    if (!response.ok) {
      const errorData = await response.json();
      alert(errorData.error || errorData.message || 'Erro ao publicar post.');
      return;
    }

    const newPost = await response.json();

    // 3. Atualiza o estado da lista local de posts
    if (parentId) {
      fetchComments(parentId);
    } else {
      setPosts((prevPosts) => [newPost, ...prevPosts]);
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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);