// src/components/NoteEdit.jsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { debounce } from '../utils/debounce.js';

const API_URL = 'http://localhost:8000/api/notes/';

const NoteEdit = () => {
  const { id } = useParams(); 
  const navigate = useNavigate(); 
  
  const isEditing = id !== undefined;
  const pageTitle = isEditing ? 'Edit Existing Note' : 'Create New Note';

  const [note, setNote] = useState({ title: '', content: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  // NEW STATES for AI features
  const [dynamicStyle, setDynamicStyle] = useState(''); // Stores CSS classes from Llama
  const [prediction, setPrediction] = useState('');     // Stores predictive text
  const [isPredicting, setIsPredicting] = useState(false); // Prediction loading state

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


  // --- Prediction Logic ---
  const fetchPrediction = async (text) => {
      // Don't predict if the text is too short or empty
      if (!text || text.length < 15) { 
          setPrediction('');
          return;
      }

      setIsPredicting(true);
      try {
          // Hits the new global endpoint /api/predict/
          const response = await fetch(`http://localhost:8000/api/predict/`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: text }),
          });

          if (!response.ok) {
              throw new Error('Prediction service unavailable');
          }
          const data = await response.json();
          setPrediction(data.prediction_text || '');

      } catch (error) {
          console.error('Prediction Error:', error);
      } finally {
          setIsPredicting(false);
      }
  };

  // Create a debounced version of the fetch function
  const debouncedFetchPrediction = useMemo(() => {
      // Use useMemo and useCallback to ensure debounce function is stable
      return debounce(fetchPrediction, 800); 
  }, []);


  // --- Handle Change (UPDATED) ---
  const handleChange = (e) => {
    // 1. Update component state
    setNote({
      ...note,
      [e.target.name]: e.target.value,
    });
    
    // 2. Trigger prediction only on content changes
    if (e.target.name === 'content') {
        debouncedFetchPrediction(e.target.value);
    }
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

  // --- Delete (D) remains the same ---
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this note?')) return;

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete note.');
      }
      
      navigate('/'); 
    } catch (error) {
      console.error('Delete error:', error);
      alert(`Error: ${error.message}`);
    }
  };

  // --- Llama Summarization Request ---
  const requestLlamaSummary = async () => {
    // ... logic remains the same ...
    setIsProcessing(true);
    try {
      const response = await fetch(`${API_URL}${id}/summarize/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to get summary from Llama service.');
      }

      const updatedNote = await response.json();
      setNote(updatedNote); 
      alert('Summary updated by Llama!');

    } catch (error) {
      console.error('Llama request error:', error);
      alert(`Llama Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Llama Styling Request (NEW) ---
  const requestLlamaStyle = async () => {
    if (!isEditing) {
        alert("Please save the note first before requesting Llama styling.");
        return;
    }
    
    setIsProcessing(true);
    try {
      // Endpoint: /api/notes/{id}/style/
      const response = await fetch(`${API_URL}${id}/style/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to get styling classes from Llama service.');
      }

      const data = await response.json();
      const styleClasses = data.style_classes || ''; 
      
      setDynamicStyle(styleClasses); // Store the classes in state
      
    } catch (error) {
      console.error('Llama style request error:', error);
      alert(`Llama Styling Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    // APPLY DYNAMIC STYLE HERE
    <div className={`max-w-4xl mx-auto p-8 rounded-xl shadow-2xl border border-gray-700 ${dynamicStyle}`}> 
      <h2 className="text-3xl font-bold text-gray-100 mb-6 border-b border-gray-700 pb-4">{pageTitle}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title Input remains the same */}
        <input 
          type="text" 
          name="title"
          value={note.title}
          onChange={handleChange}
          placeholder="Note Title" 
          required
          className="w-full p-4 text-xl bg-gray-700 text-white border border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
        />
        
        {/* Content Textarea with Prediction Overlay */}
        <div className="relative">
            <textarea
                rows="10"
                name="content"
                value={note.content}
                onChange={handleChange}
                placeholder="Note Content..." 
                required
                // Make the textarea background transparent and the text visible
                className="w-full p-4 border-2 border-gray-200 rounded-lg bg-gray-700 text-white focus:ring-blue-500 focus:border-blue-500 transition duration-150 resize-none z-10 relative"
            ></textarea>
            
            {/* Prediction Overlay */}
            {prediction && (
                <div 
                    className="absolute top-0 left-0 w-full h-full p-4 pointer-events-none text-gray-500 whitespace-pre-wrap font-sans"
                    style={{ 
                        // CRITICAL: Must align text precisely under the user's text
                        paddingTop: '1rem',
                        paddingLeft: '1rem',
                        lineHeight: '1.5', // Match Tailwind's default leading-relaxed
                        zIndex: 5 
                    }}
                >
                    <span className="invisible">{note.content}</span> 
                    {/* The note.content is displayed invisibly to maintain correct cursor position */}
                    <span className="text-gray-500/50 bg-gray-700 rounded-sm">{prediction}</span> 
                </div>
            )}

            {isPredicting && (
                <p className="text-sm text-blue-400 mt-2 absolute bottom-2 right-2 z-20">AI is thinking...</p>
            )}

        </div>
        
        {/* Current Summary Display remains the same */}
        {note.summary && (
             <div className="p-4 bg-purple-900/50 rounded-lg border border-purple-700 text-sm">
                 <p className="font-semibold text-purple-300 mb-1">Current Llama Summary:</p>
                 <p className="text-white italic">{note.summary}</p>
             </div>
        )}

        <div className="flex justify-between items-center pt-4">
          <div className='flex space-x-4'>
            {/* Save/Update Button remains the same */}
            <button 
              type="submit" 
              disabled={isProcessing}
              className={`font-bold py-3 px-6 rounded-lg transition duration-150 shadow-lg ${isProcessing ? 'bg-gray-500' : 'bg-green-600 hover:bg-green-500 text-white'}`}
            >
              {isProcessing ? 'Processing...' : (isEditing ? 'Update Note' : 'Create Note')}
            </button>

            {/* Summarize Button remains the same */}
            {isEditing && (
              <button 
                type="button" 
                onClick={requestLlamaSummary}
                disabled={isProcessing}
                className={`font-bold py-3 px-6 rounded-lg transition duration-150 shadow-lg ${isProcessing ? 'bg-gray-500' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
              >
                🪄 Llama Summarize
              </button>
            )}

            {/* NEW Style Button */}
            {isEditing && (
                <button 
                  type="button" 
                  onClick={requestLlamaStyle}
                  disabled={isProcessing}
                  className={`font-bold py-3 px-6 rounded-lg transition duration-150 shadow-lg ${isProcessing ? 'bg-gray-500' : 'bg-yellow-600 hover:bg-yellow-500 text-white'}`}
                >
                  🎨 Llama Style
                </button>
            )}

          </div>
          
          {/* Delete Button remains the same */}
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