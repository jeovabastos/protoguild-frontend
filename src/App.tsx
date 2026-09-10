import { ChannelList } from './components/ChannelList';
import { PostList } from './components/PostList';
import { PostView } from './components/PostView';
import './App.css';

export function App() {
  return (
    <div className='app'>
      <ChannelList />
      <PostList />
      <PostView />
    </div>
  );
}

export default App;