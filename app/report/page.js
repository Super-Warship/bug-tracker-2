'use client';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReportBug() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [severity, setSeverity] = useState('Medium');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const router = useRouter();

useEffect(() => {
    const protectRoute = async () => {
        // Step 1: Check for the session once
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
            // Step 2: If no session, send the user to the login terminal WITH instructions
            console.warn("Unauthorized access attempt. Redirecting to terminal...");
            router.push('/login?returnTo=/report');
        } else {
            // Step 3: Only if they are logged in, stop the loading screen
            setLoading(false);
        }
    };
    protectRoute();
}, [router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user){
            setMessage("Error: Must be logged into an account to submit a bug.")
            setIsSubmitting(false);
            return;
        }
        const { error } = await supabase.from('Bugs').insert([{title, description, severity, reporter_id: user.id}]);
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
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-zinc-950">
                <div className="text-zinc-500 animate-pulse font-mono">Verifying identity...</div>
            </div>
        );
    }
    return (
    <div className="max-w-xl mx-auto mt-20 p-6 border rounded-lg shadow-sm bg-white dark:bg-zinc-900">
        <h1 className="text-2xl font-bold mb-6">Report Bug</h1>
        
        <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
            
            <div className="flex flex-col space-y-1">
                <label className="text-sm font-semibold">Bug Title</label>
                <input 
                    type="text" 
                    required
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    placeholder="Enter bug title..."
                    className="w-full p-2 border border-gray-300 rounded bg-transparent focus:outline-blue-500"
                />
            </div>

            <div className="flex flex-col space-y-1">
                <label className="text-sm font-semibold">Severity</label>
                <select 
                    value={severity} 
                    onChange={(e) => setSeverity(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded bg-transparent focus:outline-blue-500"
                >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                </select>
            </div>

            <div className="flex flex-col space-y-1">
                <label className="text-sm font-semibold">Description</label>
                <textarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the bug..."
                    className="w-full p-2 border border-gray-300 rounded bg-transparent focus:outline-blue-500 h-32"
                ></textarea>
            </div>

            <button 
                type='submit' 
                disabled={isSubmitting} 
                className="w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
                {isSubmitting ? 'Submitting...' : 'Submit Bug'}
            </button>

            {message && <p className="text-center text-sm font-medium mt-2">{message}</p>}
        </form>
    </div>
);
}