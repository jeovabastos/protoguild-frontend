import { useApp, type Post } from '../context/AppContext';

export function PostList() {
  const { selectedChannel, posts, selectedPost, setSelectedPost, setIsCreatingPost, can, me } = useApp();

  // Scroll até a tela da direita (layout mobile)
  const scrollToPostArea = () => {
    document.querySelector('.post_area')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const handleCreatePost = () => {
    setSelectedPost(null);
    setIsCreatingPost(true);
    scrollToPostArea();
  };

  const handleSelectPost = (post: Post) => {
    setSelectedPost(post);
    scrollToPostArea();
  };

  return (
    <div className='channel_posts'>
      <div className='channel_posts_header'>
        <h3>#{selectedChannel}</h3>

        {can('post.create') ? (
          <button onClick={handleCreatePost}>+ Criar Post</button>
        ) : (
          <span>
            {me
              ? 'Modo leitura (apenas membros podem publicar)'
              : 'Modo leitura (entre com Google para participar)'}
          </span>
        )}
      </div>

      <div className='channel_posts_list'>
        {posts.map((post) => (
          <div
            key={post.id}
            onClick={() => handleSelectPost(post)}
            className={`post_card ${selectedPost?.id === post.id ? 'active' : ''}`}
          >
            <strong>{post.author_name}</strong>
            <p>{post.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
