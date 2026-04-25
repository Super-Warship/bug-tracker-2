'use client';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ViewBugs() {
    const router = useRouter();
    const [bugs, setBugs] = useState([]);
    const [severityFilter, setSeverityFilter] = useState('All');
    const [statusFilter, setStatusFilter] = useState('All');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const protectRoute = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) {
                console.warn("Unauthorized access attempt. Redirecting to terminal...");
                router.push('/?returnTo=/dashboard');
            }
        };
        protectRoute();
    }, [router]);

    useEffect(() => {
        const showBugs = async () => {
            const { data, error } = await supabase.from('Bugs').select('*').order('created_at', { ascending: false });
            if (error){
                console.error("Error: ", error.message);
            }
            else {
                setBugs(data);
            }
            setLoading(false);
        }
        showBugs();
    }, []);

    const filteredBugs = bugs.filter(bug => {
        const matchesSeverity = severityFilter === 'All' || bug.severity === severityFilter;
        const currentStatus = (bug.status || "Open").replace(/'/g, "");
        const matchesStatus = statusFilter === 'All' || currentStatus === statusFilter;

        return matchesSeverity && matchesStatus;
    });

    if (loading) return <div className="p-8 text-center font-mono">Loading bug dashboard...</div>

    return (
    <div className="max-w-7xl mx-auto p-8 mt-10">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Bug Dashboard</h1>
            
            <div className="flex gap-3">
                <select className="p-2 border rounded bg-white dark:bg-zinc-800 text-sm" 
                onChange={(e) => setSeverityFilter(e.target.value)}>
                    <option value="All">All Severities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                </select>
                <select className="p-2 border rounded bg-white dark:bg-zinc-800 text-sm" 
                onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Closed">Closed</option>
                </select>
            </div>
        </div>

<div className="overflow-hidden border rounded-lg shadow-sm">
    <table className="w-full text-left border-collapse bg-white dark:bg-zinc-900 table-fixed">

<thead className="bg-gray-50 dark:bg-zinc-800 border-b">
    <tr>
  <th className="p-4 font-semibold text-sm w-1/5">Title</th>
  <th className="p-4 font-semibold text-sm w-1/5">Description</th>
  <th className="p-4 font-semibold text-sm w-1/5">Submitter</th>
  <th className="p-4 font-semibold text-sm w-1/5">Date</th>
  <th className="p-4 font-semibold text-sm w-1/5 text-center">Severity</th>
  <th className="p-4 font-semibold text-sm w-1/5 text-center">Status</th>
</tr>
</thead>
        
        <tbody className="divide-y">{filteredBugs.map((bug) => (
            
                <tr key={bug.id} onClick={() => router.push(`/dashboard/bugs/${bug.id}`)} className="hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer group">
                    <td className="p-4 text-sm font-medium align-top group-hover:text-blue-600 transition-colors">{bug.title}</td>
                    
                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400 align-top leading-relaxed">
                        {bug.description}
                    </td>

                    <td className="p-4 text-xs font-mono text-zinc-500">
                        {bug.reporter_id?.slice(0, 8) || 'Unknown'}
                    </td>

                    <td className="p-4 text-sm text-zinc-500">
                        {new Date(bug.created_at).toLocaleDateString()}
                    </td>
                    
                    <td className="p-4 text-sm text-center align-top">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            bug.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                            bug.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                        }`}>
                            {bug.severity}
                        </span>
                    </td>

                    <td className="p-4 text-sm text-center align-top italic text-zinc-500">
                        {(bug.status || "Open").replace(/'/g, "")}
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
</div>

        {filteredBugs.length === 0 && (
            <div className="text-center py-20 bg-gray-50 dark:bg-zinc-800/50 rounded-b-lg border-t-0 border border-gray-200">
                <p className="text-gray-500 italic">No bugs match these filters. Technical logs are clear.</p>
            </div>
        )}
    </div>
    );
}