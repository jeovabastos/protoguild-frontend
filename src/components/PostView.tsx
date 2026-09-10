import { useState } from 'react';
import { useApp } from '../context/AppContext';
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
    isAdmin
  } = useApp();

  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');

  // Função centralizada para fazer o scroll de volta para o meio
  const scrollToChannelPosts = () => {
    const channelPosts = document.querySelector('.channel_posts');
    if (channelPosts) {
      channelPosts.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest', 
        inline: 'start' 
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) return;

    await createPostOrComment(content, authorName);
    setContent('');
    setAuthorName('');

    // Se ele estava criando um POST (e não apenas comentando), volta para a tela do meio
    if (isCreatingPost) {
      scrollToChannelPosts();
    }
  };

  return (
    <div className='post_area'>
      {selectedPost ? (
        <div className='currently_post_area'>
          <div className='currently_post_content'>
            <strong>{selectedPost.author_name}</strong>
            {/* <button onClick={(e) => { e.stopPropagation(); handleDelete(selectedPost.id); }}>
              DELETE
            </button>
            <button onClick={(e) => { e.stopPropagation(); handleEdit(selectedPost); }}>
              EDITAR
            </button> */}

            {isAdmin ? (
                <div>
                  <button onClick={(e) => {e.stopPropagation(); handleEdit(selectedPost);}}>Editar</button>
                  <button onClick={(e) => {e.stopPropagation(); handleDelete(selectedPost.id);}}>Excluir</button>
                </div>
              ) : <span>Modo leitura, faça login para editar ou apagar o post</span>}

            <p>{selectedPost.content}</p>
            <OpenGraphCard
              og_url={selectedPost.og_url}
              og_title={selectedPost.og_title}
              og_description={selectedPost.og_description}
              og_image={selectedPost.og_image}
            />
          </div>

          <form onSubmit={handleSubmit} className='new_comment_form'>
            <input
              type="text"
              placeholder="Seu nome"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className='new_comment_form_name'
            />
            <input
              type="text"
              placeholder="Responder ao post..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className='new_comment_form_content'
            />
            <button type="submit">Comentar</button>
          </form>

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
                {/* <button onClick={(e) => { e.stopPropagation(); handleDelete(comment.id); }}>
                  DELETE
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleEdit(comment); }}>
                  EDITAR
                </button> */}


                {isAdmin ? (
                  <div>
                    <button onClick={(e) => {e.stopPropagation(); handleEdit(selectedPost);}}>Editar</button>
                    <button onClick={(e) => {e.stopPropagation(); handleDelete(selectedPost.id);}}>Excluir</button>
                  </div>
                ) : <span>Modo leitura, faça login para editar ou apagar o post</span>}
                </div>
                ))}
          </div>
        </div>
      ) : isCreatingPost ? (
        <div className='new_post_area'>
          <h2>Novo Post em #{selectedChannel}</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Seu nome (opcional)"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className='new_post_author_name'
            />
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
        </div>
      ) : (
        <div className='empty_post'>
          <p>Selecione um post ao lado para ler ou clique em <strong>+ Criar Post</strong>.</p>
        </div>
      )}
    </div>
  );
}


// import { useState } from 'react';
// import { useApp } from '../context/AppContext';
// import { OpenGraphCard } from './OpenGraphCard';

// export function PostView() {
//   const {
//     selectedChannel,
//     selectedPost,
//     comments,
//     isCreatingPost,
//     setIsCreatingPost,
//     createPostOrComment,
//     handleEdit,
//     handleDelete,
//   } = useApp();

//   const [authorName, setAuthorName] = useState('');
//   const [content, setContent] = useState('');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!content.trim()) return;
//     await createPostOrComment(content, authorName);
//     setContent('');
//   };

//   return (
//     <div className='post_area'>
//       {selectedPost ? (
//         <div className='currently_post_area'>
//           <div className='currently_post_content'>
//             <strong>{selectedPost.author_name}</strong>
//             <button onClick={(e) => { e.stopPropagation(); handleDelete(selectedPost.id); }}>
//               DELETE
//             </button>
//             <button onClick={(e) => { e.stopPropagation(); handleEdit(selectedPost); }}>
//               EDITAR
//             </button>
//             <p>{selectedPost.content}</p>
//             <OpenGraphCard
//               og_url={selectedPost.og_url}
//               og_title={selectedPost.og_title}
//               og_description={selectedPost.og_description}
//               og_image={selectedPost.og_image}
//             />
//           </div>

//           <form onSubmit={handleSubmit} className='new_comment_form'>
//             <input
//               type="text"
//               placeholder="Seu nome"
//               value={authorName}
//               onChange={(e) => setAuthorName(e.target.value)}
//               className='new_comment_form_name'
//             />
//             <input
//               type="text"
//               placeholder="Responder ao post..."
//               value={content}
//               onChange={(e) => setContent(e.target.value)}
//               className='new_comment_form_content'
//             />
//             <button type="submit">Comentar</button>
//           </form>

//           <h4>Comentários</h4>

//           <div className='currently_post_comments'>
//             {comments.map((comment) => (
//               <div key={comment.id} className='post_comment'>
//                 <strong>{comment.author_name}</strong>
//                 <p>{comment.content}</p>
//                 <OpenGraphCard
//                   og_url={comment.og_url}
//                   og_title={comment.og_title}
//                   og_description={comment.og_description}
//                   og_image={comment.og_image}
//                 />
//                 <button onClick={(e) => { e.stopPropagation(); handleDelete(comment.id); }}>
//                   DELETE
//                 </button>
//                 <button onClick={(e) => { e.stopPropagation(); handleEdit(comment); }}>
//                   EDITAR
//                 </button>
//               </div>
//             ))}
//           </div>
//         </div>
//       ) : isCreatingPost ? (
//         <div className='new_post_area'>
//           <h2>Novo Post em #{selectedChannel}</h2>
//           <form onSubmit={handleSubmit}>
//             <input
//               type="text"
//               placeholder="Seu nome (opcional)"
//               value={authorName}
//               onChange={(e) => setAuthorName(e.target.value)}
//               className='new_post_author_name'
//             />
//             <textarea
//               placeholder={`O que deseja publicar em #${selectedChannel}?`}
//               value={content}
//               onChange={(e) => setContent(e.target.value)}
//               rows={5}
//               className='new_post_content'
//             />
//             <div className='new_post_options'>
//               <button className='publishPost' type="submit">Publicar</button>
//               <button type="button" onClick={() => setIsCreatingPost(false)}>
//                 Cancelar
//               </button>
//             </div>
//           </form>
//         </div>
//       ) : (
//         <div className='empty_post'>
//           <p>Selecione um post ao lado para ler ou clique em <strong>+ Criar Post</strong>.</p>
//         </div>
//       )}
//     </div>
//   );
// }