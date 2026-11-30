import { useState } from 'react';
import { useApp, type Post } from '../context/AppContext';
import { OpenGraphCard } from './OpenGraphCard';

export function PostView() {
  const {
    selectedChannel,
    selectedPost,
    comments,
    isCreatingPost,
    setIsCreatingPost,
    createPostOrComment,
    handleEdit,
    handleDelete,
    me,
    can,
    canEdit,
    canDelete,
  } = useApp();

  const [content, setContent] = useState('');

  const scrollToChannelPosts = () => {
    document.querySelector('.channel_posts')?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    await createPostOrComment(content);
    setContent('');

    // Se estava criando um POST (e não comentando), volta para a lista
    if (isCreatingPost) {
      scrollToChannelPosts();
    }
  };

  // Botões de editar/excluir de um post OU comentário (cada um com a própria permissão)
  const renderActions = (item: Post) => {
    const showEdit = canEdit(item);
    const showDelete = canDelete(item);
    if (!showEdit && !showDelete) return null;

    return (
      <div>
        {showEdit && (
          <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }}>Editar</button>
        )}
        {showDelete && (
          <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}>Excluir</button>
        )}
      </div>
    );
  };

  const readOnlyMessage = me
    ? 'Apenas membros podem participar.'
    : 'Entre com Google para participar.';

  return (
    <div className='post_area'>
      {selectedPost ? (
        <div className='currently_post_area'>
          <div className='currently_post_content'>
            <strong>{selectedPost.author_name}</strong>
            {renderActions(selectedPost)}

            <p>{selectedPost.content}</p>
            <OpenGraphCard
              og_url={selectedPost.og_url}
              og_title={selectedPost.og_title}
              og_description={selectedPost.og_description}
              og_image={selectedPost.og_image}
            />
          </div>

          {can('comment.create') ? (
            <form onSubmit={handleSubmit} className='new_comment_form'>
              <input
                type="text"
                placeholder="Responder ao post..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className='new_comment_form_content'
              />
              <button type="submit">Comentar</button>
            </form>
          ) : (
            <span>{readOnlyMessage}</span>
          )}

          <h4>Comentários</h4>

          <div className='currently_post_comments'>
            {comments.map((comment) => (
              <div key={comment.id} className='post_comment'>
                <strong>{comment.author_name}</strong>
                <p>{comment.content}</p>
                <OpenGraphCard
                  og_url={comment.og_url}
                  og_title={comment.og_title}
                  og_description={comment.og_description}
                  og_image={comment.og_image}
                />
                {renderActions(comment)}
              </div>
            ))}
          </div>
        </div>
      ) : isCreatingPost ? (
        <div className='new_post_area'>
          <h2>Novo Post em #{selectedChannel}</h2>
          {can('post.create') ? (
            <form onSubmit={handleSubmit}>
              <textarea
                placeholder={`O que deseja publicar em #${selectedChannel}?`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                className='new_post_content'
              />
              <div className='new_post_options'>
                <button className='publishPost' type="submit">Publicar</button>
                <button type="button" onClick={() => { setIsCreatingPost(false); scrollToChannelPosts(); }}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <span>{readOnlyMessage}</span>
          )}
        </div>
      ) : (
        <div className='empty_post'>
          <p>Selecione um post ao lado para ler{can('post.create') && <> ou clique em <strong>+ Criar Post</strong></>}.</p>
        </div>
      )}
    </div>
  );
}
