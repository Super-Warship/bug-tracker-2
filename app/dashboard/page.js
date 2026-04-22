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
    return (<div>
        <h1>Bug Dashboard</h1>
        <table border="1" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
                <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Severity</th>
                </tr>
            </thead>
            <tbody>
                {bugs.map((bug) => (
                    <tr key={bug.id}>
                        <td>{bug.title}</td>
                        <td>{bug.description}</td>
                        <td>{bug.severity}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>);
}