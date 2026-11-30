import { useEffect } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { ChannelList } from './components/ChannelList';
import { PostList } from './components/PostList';
import { PostView } from './components/PostView';
import LandingPage from './components/LandingPage';
import './App.css';

import { useApp, CHANNELS } from './context/AppContext';

function ForumLayout() {
  const { channel } = useParams<{ channel: string }>();
  const { selectedPostId, isCreatingPost } = useApp();

  // Em telas pequenas, abrir um link direto de post deve mostrar a área do post
  useEffect(() => {
    if (selectedPostId || isCreatingPost) {
      document.querySelector('.post_area')?.scrollIntoView({
        behavior: 'auto',
        block: 'nearest',
        inline: 'start',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Canal inexistente (sem post na URL): volta para o geral
  const knownChannel = CHANNELS.some((c) => c.id === channel);
  if (!knownChannel && !selectedPostId) {
    return <Navigate to="/c/general" replace />;
  }

  return (
    <>
      <ChannelList />
      <PostList />
      <PostView />
    </>
  );
}

export function App() {
  return (
    <div className='app'>
      <Routes>
        <Route path='/' element={<LandingPage />} />
        <Route path='/c/:channel/*' element={<ForumLayout />} />
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </div>
  );
}

export default App;
