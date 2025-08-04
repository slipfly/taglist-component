import './App.css'
import TagList from './components/Taglist/Taglist.tsx'
import {items} from './mockups/mock-data.tsx'

function App() {
  return (
    <>
      <TagList items={items} />
    </>
  )
}

export default App
