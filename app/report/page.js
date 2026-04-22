'use client';
import { supabase } from '@/lib/supabaseClient';
import { useState } from 'react';

export default function ReportBug() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [severity, setSeverity] = useState('Medium');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const { error } = await supabase.from('Bugs').insert([{title, description, severity}]);
        if (error){
            setMessage("Error: " + error.message);
            setIsSubmitting(false);
        }
        else {
            setMessage("Bug submitted.  Thank you for bring this to our attention!")
            setTitle("");
            setDescription("")
            setIsSubmitting(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <input type = "text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Bug Title"/>
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
            </select>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
            <button type='submit' disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Bug'}</button>
            {message && <p>{message}</p>}
        </form>
    );
}