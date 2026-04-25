'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter, useSearchParams } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [message, setMessage] = useState('');
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleAuth = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setMessage('');

        if (isSignUp) {
            const isAdminDomain = email.endsWith('@cookiemasterson.net');
            // EXECUTION: Create new identity
            const { data, error } = await supabase.auth.signUp({ email, password, options: { data: {role: isAdminDomain ? 'admin': 'regular', is_privileged: isAdminDomain}} });
            if (error) {
                setMessage("Sign Up Error: " + error.message);
            } else {
                setMessage("Success! Check your email or try logging in.");
                setIsSignUp(false); // Flip them back to the login view
            }
        } else {
            // EXECUTION: Verify existing identity
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) {
                setMessage("Login Error: " + error.message);
            } else {
                const destination = searchParams.get('returnTo') || '/dashboard';
                router.push(destination);
            }
        }
        setIsProcessing(false);
    };

    return (
        <div className="max-w-md mx-auto mt-24 p-8 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900 shadow-xl">
            <h1 className="text-3xl font-bold mb-2 text-zinc-900 dark:text-zinc-100">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-zinc-500 mb-8 text-sm">
                {isSignUp ? 'Join the bug tracking team.' : 'Please enter your details.'}
            </p>

            <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Email Address</label>
                    <input 
                        type="email" 
                        required
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-3 border rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="name@example.com"
                    />
                </div>
                <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Password</label>
                    <input 
                        type="password" 
                        required
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full p-3 border rounded-lg bg-transparent focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="••••••••"
                    />
                </div>
                
                <button 
                    disabled={isProcessing}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                    {isProcessing ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Log In')}
                </button>
            </form>

            <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800 text-center">
                <button 
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-sm text-blue-500 hover:text-blue-600 font-medium transition-colors"
                >
                    {isSignUp ? 'Already have an account? Log In' : "Don't have an account? Create one"}
                </button>
            </div>

            {message && (
                <div className={`mt-4 p-3 rounded text-sm text-center ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {message}
                </div>
            )}
        </div>
    );
}