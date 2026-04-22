'use client';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';

export default function ViewBugs() {
    const [bugs, setBugs] = useState([]);
    useEffect(() => {
        const showBugs = async () => {
            const { data, error } = await supabase.from('Bugs').select('*');
            if (error){
                console.error("Error: ", error.message);
            }
            else {
                setBugs(data);
            }
        }
        showBugs();
    }, []);
    return (
    /* 1. Increased max-width to give the table more horizontal space */
    <div className="max-w-7xl mx-auto p-8 mt-10">
        <h1 className="text-3xl font-bold mb-8">Bug Dashboard</h1>
        
        <div className="overflow-hidden border rounded-lg shadow-sm">
            <table className="w-full text-left border-collapse bg-white dark:bg-zinc-900 table-fixed">
                
                <thead className="bg-gray-50 dark:bg-zinc-800 border-b">
                    <tr>
                        {/* 2. Assigning specific widths to columns */}
                        <th className="p-4 font-semibold text-sm w-1/4">Title</th>
                        <th className="p-4 font-semibold text-sm w-1/2">Description</th>
                        <th className="p-4 font-semibold text-sm w-1/4 text-center">Severity</th>
                    </tr>
                </thead>
                
                <tbody className="divide-y">
                    {bugs.map((bug) => (
                        <tr key={bug.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors">
                            <td className="p-4 text-sm font-medium align-top">{bug.title}</td>
                            
                            {/* 3. Description now has plenty of room and wraps naturally */}
                            <td className="p-4 text-sm text-gray-600 dark:text-gray-400 align-top leading-relaxed">
                                {bug.description}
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
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {bugs.length === 0 && (
            <div className="text-center py-20 bg-gray-50 dark:bg-zinc-800/50 rounded-b-lg border-t-0 border border-gray-200">
                <p className="text-gray-500 italic">No bugs reported yet. Technical logs are clear.</p>
            </div>
        )}
    </div>
);
}