// src/components/NoteEdit.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
// import { mockNotes } from '../mockData.js'; // REMOVE MOCK DATA IMPORT

const API_URL = 'http://localhost:8000/api/notes/';

const NoteEdit = () => {
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  
  const isEditing = id !== undefined;
  const pageTitle = isEditing ? 'Edit Existing Note' : 'Create New Note';

  const [note, setNote] = useState({ title: '', content: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Fetch Note Data (R) ---
  useEffect(() => {
    if (isEditing) {
      const fetchNote = async () => {
        try {
          const response = await fetch(`${API_URL}${id}/`);
          if (!response.ok) {
            throw new Error('Note not found');
          }
          const data = await response.json();
          setNote(data);
        } catch (error) {
          console.error('Error fetching note:', error);
          navigate('/'); 
        }
      };
      fetchNote();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    setNote({
      ...note,
      [e.target.name]: e.target.value,
    });
  };

  // --- Save/Update (C & U) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `${API_URL}${id}/` : API_URL;

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${isEditing ? 'update' : 'create'} note.`);
      }

      navigate('/'); // Go back to the list page on success
    } catch (error) {
      console.error('Submission error:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Delete (D) ---
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete note.');
      }
      
      navigate('/'); // Go back to list on successful delete
    } catch (error) {
      console.error('Delete error:', error);
      alert(`Error: ${error.message}`);
    }
  };

  // --- Llama Summarization Request (AI) ---
  const requestLlamaSummary = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch(`${API_URL}${id}/summarize/`, {
        method: 'POST', // Use POST method for custom action
        headers: { 'Content-Type': 'application/json' },
        // No body needed, Django only needs the PK from the URL
      });

      if (!response.ok) {
        throw new Error('Failed to get summary from Llama service.');
      }

      const updatedNote = await response.json();
      setNote(updatedNote); // Update the state with the new summary
      alert('Summary updated by Llama!');

    } catch (error) {
      console.error('Llama request error:', error);
      alert(`Llama Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700">
      <h2 className="text-3xl font-bold text-gray-100 mb-6 border-b border-gray-700 pb-4">{pageTitle}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title Input */}
        <input 
          type="text" 
          name="title"
          value={note.title}
          onChange={handleChange}
          placeholder="Note Title" 
          required
          className="w-full p-4 text-xl bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
        />
        
        {/* Content Textarea */}
        <textarea
          rows="10"
          name="content"
          value={note.content}
          onChange={handleChange}
          placeholder="Note Content..." 
          required
          className="w-full p-4 bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 resize-none"
        ></textarea>

        {note.summary && (
             <div className="p-4 bg-purple-900/50 rounded-lg border border-purple-700 text-sm">
                 <p className="font-semibold text-purple-300 mb-1">Current Llama Summary:</p>
                 <p className="text-white italic">{note.summary}</p>
             </div>
        )}

        <div className="flex justify-between items-center pt-4">
          <div className='flex space-x-4'>
            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={isProcessing}
              className={`font-bold py-3 px-6 rounded-lg transition duration-150 shadow-lg ${isProcessing ? 'bg-gray-500' : 'bg-green-600 hover:bg-green-500 text-white'}`}
            >
              {isProcessing ? 'Processing...' : (isEditing ? 'Update Note' : 'Create Note')}
            </button>

            {/* AI Action Button (Llama) */}
            {isEditing && ( // Only allow summary on existing notes
              <button 
                type="button" 
                onClick={requestLlamaSummary}
                disabled={isProcessing}
                className={`font-bold py-3 px-6 rounded-lg transition duration-150 shadow-lg ${isProcessing ? 'bg-gray-500' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
              >
                🪄 Ask Llama to Summarize
              </button>
            )}
          </div>
          
          {isEditing && (
            <button 
              type="button" 
              onClick={handleDelete}
              disabled={isProcessing}
              className="text-red-500 hover:text-red-400 font-bold py-2 px-4 transition duration-150"
            >
              Delete Note
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default NoteEdit;