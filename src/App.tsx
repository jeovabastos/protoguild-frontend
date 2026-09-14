import { ChannelList } from './components/ChannelList';
import { PostList } from './components/PostList';
import { PostView } from './components/PostView';
import LandingPage from './components/LandingPage';
import './App.css';

import { useApp } from './context/AppContext';

export function App() {
  const {isGuest} = useApp()

  return (
    <div className='app'>
      {!isGuest ? 
        <LandingPage/> : 
        <>
          <ChannelList />
          <PostList />
          <PostView />
        </>
      }
    </div>
  );
}

export default App;