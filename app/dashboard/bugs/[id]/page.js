'use client';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function BugDetails() {
    const { id } = useParams(); 
    const router = useRouter();
    const [bug, setBug] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isPrivileged, setIsPrivileged] = useState(false);

    // Form State for Status Transitions
    const [newStatus, setNewStatus] = useState('');
    const [internalComment, setInternalComment] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    /* Inside BugDetails component */

    // NEW AUTH GUARD: Protects this specific bug detail route
    useEffect(() => {
        const protectRoute = async () => {
            // Step 1: Query Supabase for an active session
            const { data: { session } } = await supabase.auth.getSession();
        
            if (!session) {
                // Step 2: Capture current forensics path for deep-linking
                const currentPath = window.location.pathname;
                console.warn("Unauthorized access to bug forensics. Redirecting...");
            
                // Step 3: Bounce to login with instructions to return here
                router.push(`/login?returnTo=${currentPath}`);
            }
        };
        protectRoute();
    }, [router]);

    // Effect 1: Fetch Bug and History
    useEffect(() => {
        const fetchBugIntelligence = async () => {
            const { data: bugData } = await supabase.from('Bugs').select('*').eq('id', id).single();
            const { data: histData } = await supabase.from('status-history')
                .select('*')
                .eq('bug_id', id)
                .order('created_at', { ascending: false });

            setBug(bugData);
            setNewStatus(bugData?.status || 'Open'); // Set initial dropdown value
            setHistory(histData || []);
            setLoading(false);
        };
        if (id) fetchBugIntelligence();
    }, [id]);

    // Effect 2: Check Admin Privileges
    useEffect(() => {
        const checkAdminStatus = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            const userRole = user?.user_metadata?.role;
            if (userRole === 'admin') {
                setIsPrivileged(true);
            }
        };
        checkAdminStatus();
    }, []);

    // Function to handle the actual database update
    const handleStatusUpdate = async (e) => {
        e.preventDefault();
        setIsUpdating(true);

        const { data: { user } } = await supabase.auth.getUser();

        // 1. Update the main Bug status
        const { error: bugError } = await supabase
            .from('Bugs')
            .update({ status: newStatus })
            .eq('id', id);

        // 2. Insert the transition record into the audit trail
        const { error: histError } = await supabase
            .from('status-history')
            .insert([{
                bug_id: id,
                status: newStatus,
                comment: internalComment,
                changed_by: user?.id // Logs the admin's UUID
            }]);

        if (!bugError && !histError) {
            setInternalComment('');
            window.location.reload(); // Refresh to show new history/status
        }
        setIsUpdating(false);
    };

    if (loading) return <div className="p-8 font-mono text-center">Decrypting bug records...</div>;
    if (!bug) return <div className="p-8 text-center text-red-500">Error: Bug {id} not found.</div>;

    const statusLogs = history;
    const commentLogs = history.filter(entry => entry.comment && entry.comment.trim() !== "");

    return (
        <div className="max-w-6xl mx-auto p-8 mt-10">
            <h1 className="text-3xl font-bold mb-6">{bug.title}</h1>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                    {/* Full Description Section */}
                    <section className="p-6 bg-white dark:bg-zinc-900 border rounded-xl shadow-sm">
                        <h2 className="text-xs font-bold uppercase text-zinc-400 mb-4">Detailed Report</h2>
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{bug.description}</p>
                    </section>

                    {/* PRIVILEGED SECTION: Status Management */}
                    {isPrivileged && (
                        <section className="p-6 bg-blue-50/50 dark:bg-blue-900/10 border-2 border-blue-200 dark:border-blue-800 rounded-2xl">
                            <h2 className="text-xl font-bold text-blue-800 dark:text-blue-400 mb-4">Privileged: Status Management</h2>
                            <form onSubmit={handleStatusUpdate} className="space-y-4">
                                <div className="flex gap-4">
                                    <select 
                                        value={newStatus}
                                        onChange={(e) => setNewStatus(e.target.value)}
                                        className="p-2 border rounded-lg bg-white dark:bg-zinc-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Open">Open</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Resolved">Resolved</option>
                                    </select>
                                    <button 
                                        disabled={isUpdating}
                                        type="submit" 
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        {isUpdating ? 'Updating...' : 'Update Transition'}
                                    </button>
                                </div>
                                <textarea 
                                    value={internalComment}
                                    onChange={(e) => setInternalComment(e.target.value)}
                                    required
                                    className="w-full p-4 border rounded-xl text-sm min-h-[100px] outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800"
                                    placeholder="Add an internal comment for this status change..."
                                />
                            </form>
                        </section>
                    )}

                    {/* Dedicated Comments Section */}
                    <section>
                        <h2 className="text-xl font-bold mb-4">Technical Comments</h2>
                        <div className="space-y-4">
                            {commentLogs.length > 0 ? commentLogs.map((entry) => (
                                <div key={entry.id} className="p-4 border-l-4 border-zinc-300 bg-zinc-50 dark:bg-zinc-800/40 rounded-r-lg">
                                    <p className="text-sm text-gray-700 dark:text-gray-300">"{entry.comment}"</p>
                                    <div className="mt-2 text-[10px] text-zinc-500 flex justify-between">
                                        <span>User: {entry.changed_by?.slice(0, 8)}</span>
                                        <span>{new Date(entry.created_at).toLocaleString()}</span>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-sm text-zinc-500 italic">No comments recorded.</p>
                            )}
                        </div>
                    </section>
                </div>

                {/* Status History Sidebar */}
                <section className="space-y-6">
                    <h2 className="text-xl font-bold">Status History</h2>
                    <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-zinc-200">
                        {statusLogs.map((entry) => (
                            <div key={entry.id} className="relative flex items-center justify-between pl-10">
                                <div className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-white border-2 border-zinc-200 text-[10px] dark:bg-zinc-900 dark:border-zinc-700">
                                    LOG
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold px-2 py-1 bg-zinc-200 dark:bg-zinc-700 rounded w-fit">
                                        {(entry.status || "Open").replace(/'/g, "")}
                                    </span>
                                    <span className="text-[10px] text-zinc-400 mt-1">
                                        {new Date(entry.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}