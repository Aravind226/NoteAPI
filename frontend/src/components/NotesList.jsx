// src/components/NotesList.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
// import { mockNotes } from '../mockData.js'; // REMOVE MOCK DATA IMPORT

const NotesList = () => {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Define the fetch logic as a reusable function
  const fetchNotes = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/notes/');
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setNotes(data);
    } catch (error) {
      console.error('Failed to fetch notes:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]); // Run only on initial mount

  if (isLoading) {
    return (
      <div className="text-center text-xl text-white mt-20">
        Loading Notes...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      <div className="flex justify-between items-center mb-10 p-4 border-b border-gray-700">
        <h2 className="text-3xl font-light text-gray-200">All Notes <span className="text-blue-400 font-bold">({notes.length})</span></h2>
        
        <Link 
          to="/create" 
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2 px-5 rounded-md transition duration-150 shadow-lg"
        >
          + New Note
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {notes.map((note) => (
          <div 
            key={note.id} 
            className="bg-gray-800 p-6 rounded-xl shadow-2xl hover:shadow-blue-500/30 transition duration-300 border border-gray-700"
          >
            <h3 className="text-2xl font-bold text-white mb-3 truncate">
              {note.title}
            </h3>
            
            {/* Display the Llama summary if available, otherwise show content */}
            <p className="text-gray-400 mb-4 line-clamp-3 leading-relaxed">
              {note.summary || note.content}
            </p>
            {note.summary && (
              <span className="text-xs text-purple-400 font-medium italic">
                Summarized by Llama 🪄
              </span>
            )}
            
            <div className="flex justify-between items-end border-t border-gray-700 pt-4 mt-2">
              <span className="text-xs text-gray-500 italic">
                Updated: {new Date(note.updated_at).toLocaleDateString()}
              </span>
              
              <Link 
                to={`/edit/${note.id}`} 
                className="text-blue-400 hover:text-blue-300 font-medium flex items-center transition duration-150"
              >
                Edit Note 
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {notes.length === 0 && !isLoading && (
        <p className="text-center text-gray-500 italic p-10 mt-10 border border-dashed border-gray-700 rounded-lg">
            No notes found. Start by creating one!
        </p>
      )}
    </div>
  );
};

export default NotesList;