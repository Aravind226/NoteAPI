// src/App.jsx

import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'; // 🚨 IMPORT LINK
import NotesList from './components/NotesList.jsx';
import NoteEdit from './components/NoteEdit.jsx';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-900">
        <header className="text-center pt-10 pb-6 mb-8 border-b border-gray-700">
          
          {/* 🚨 WRAP THE HEADER CONTENT IN A LINK COMPONENT */}
          <Link to="/" className="inline-block hover:opacity-80 transition duration-150">
            <h1 className="text-5xl font-extrabold text-white">LlamaNotes</h1>
            <p className="text-lg text-blue-400">AI-Enhanced Notes API</p>
          </Link>
          
        </header>

        <Routes>
          {/* Main page to display all notes */}
          <Route path="/" element={<NotesList />} />

          {/* Page for creating a new note */}
          <Route path="/create" element={<NoteEdit />} />

          {/* Page for editing an existing note (Note ID in URL) */}
          <Route path="/edit/:id" element={<NoteEdit />} />
        </Routes>
        
      </div>
    </Router>
  );
}

export default App;