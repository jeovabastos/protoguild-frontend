import { useApp, type Post } from '../context/AppContext';

export function PostList() {
  const { selectedChannel, posts, selectedPost, setSelectedPost, setIsCreatingPost, isAdmin } = useApp();

  // Função centralizada para fazer o scroll até a tela da direita
  const scrollToPostArea = () => {
    const postArea = document.querySelector('.post_area');
    if (postArea) {
      postArea.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'nearest', 
        inline: 'start' 
      });
    }
  };

  // Handler para quando clica em Criar Post
  const handleCreatePost = () => {
    setSelectedPost(null); 
    setIsCreatingPost(true);
    scrollToPostArea(); // Dispara o scroll automático
  };

  // Handler para quando clica em um Post existente
  const handleSelectPost = (post: Post | null) => {
    setSelectedPost(post);
    scrollToPostArea(); // Dispara o scroll automático
  };

  return (
    <div className='channel_posts'>
      <div className='channel_posts_header'>
        <h3>#{selectedChannel}</h3>
        {/* Adicionado o handler correto aqui */}
        {isAdmin ? (<button onClick={handleCreatePost}>
          + Criar Post
        </button>) : <span>Modo leitura (faça login como admin para publicar)</span>}
      </div>

      <div className='channel_posts_list'>
        {posts.map((post) => (
          <div
            key={post.id}
            /* Substituído pelo handler correto aqui */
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


// import { useApp } from '../context/AppContext';

// export function PostList() {
//   const { selectedChannel, posts, selectedPost, setSelectedPost, setIsCreatingPost } = useApp();

//   const postArea = document.querySelector('.post_area'); // para onde vai
//   const postCard = document.querySelectorAll('.post_card'); // onde está agora

//   postCard.forEach(post => {
//       post.addEventListener('click', () => {
//           // Faz o scroll ir até a área de forma suave
//           postArea?.scrollIntoView({ 
//               behavior: 'smooth', 
//               block: 'nearest', 
//               inline: 'start' 
//           });
//       });
//   });


//   return (
//     <div className='channel_posts'>
//       <div className='channel_posts_header'>
//         <h3>#{selectedChannel}</h3>
//         <button onClick={() => { setSelectedPost(null); setIsCreatingPost(true); }}>
//           + Criar Post
//         </button>
//       </div>

//       <div className='channel_posts_list'>
//         {posts.map((post) => (
//           <div
//             key={post.id}
//             onClick={() => setSelectedPost(post)}
//             className={`post_card ${selectedPost?.id === post.id ? 'active' : ''}`}
//           >
//             <strong>{post.author_name}</strong>
//             <p>{post.content}</p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }