"use client";

import React, { useState, useEffect } from 'react';
import { useRouter as useNavigate, useSearchParams } from 'next/navigation';
import { ArrowLeft, Mail, MessageSquare, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export const Contact: React.FC = () => {
    const navigate = useNavigate();
    const searchParams = useSearchParams();
    const { currentUser } = useAuth();

    const reportUserId = searchParams.get('reportUserId') || searchParams.get('report_user_id') || '';
    const reportUserName = searchParams.get('reportUserName') || searchParams.get('report_user_name') || '';

    const [subject, setSubject] = useState(reportUserId ? 'Report User' : '');
    const [message, setMessage] = useState(
        reportUserId
            ? `I want to report user: ${reportUserName} (ID: ${reportUserId})\n\nReason: `
            : ''
    );
    const [email, setEmail] = useState(currentUser?.universityEmail || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        if (currentUser?.universityEmail && !email) {
            setEmail(currentUser.universityEmail);
        }
    }, [currentUser, email]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setErrorMessage(null);

        const payload = {
            user_id: currentUser?.id || null,
            email: email.trim(),
            category: reportUserId ? 'Report User' : (subject.trim() || 'General Inquiry'),
            message: message.trim(),
            status: 'open'
        };

        try {
            // First attempt: Server API endpoint (bypasses client-side RLS issues)
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                setSubmitted(true);
                setTimeout(() => {
                    navigate.back();
                }, 2000);
                return;
            }

            // Fallback: Direct Supabase client insert
            const { error } = await supabase
                .from('support_tickets')
                .insert(payload);

            if (error) {
                console.error('Error submitting support ticket:', error);
                setErrorMessage('Failed to send message. Please try again.');
                setIsSubmitting(false);
                return;
            }

            setSubmitted(true);
            setTimeout(() => {
                navigate.back();
            }, 2000);
        } catch (err) {
            console.error('Unexpected error submitting support ticket:', err);
            setErrorMessage('An unexpected error occurred. Please try again.');
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="h-full w-full bg-transparent flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 bg-green-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Mail className="w-8 h-8 text-green-500" />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">Message Sent!</h2>
                    <p className="text-gray-400 text-sm">We'll get back to you soon.</p>
                </div>
            </div>
        );
    }

    return (
        <main className="h-screen w-full overflow-y-auto overflow-x-hidden bg-black text-white font-sans flex flex-col">
            {/* Header */}
            <div className="px-4 py-3 bg-black/95 backdrop-blur-md border-b border-gray-800 flex items-center gap-3">
                <button
                    onClick={() => navigate.back()}
                    aria-label="Go back"
                    className="p-2 -ml-2 text-gray-400 hover:text-white rounded-full hover:bg-gray-800 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <h1 className="text-lg font-bold text-white">Contact Support</h1>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-2xl mx-auto">
                    {reportUserId && (
                        <div className="bg-red-900/10 border border-red-800/30 rounded-xl p-4 mb-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                                <div>
                                    <h3 className="text-sm font-bold text-red-400 mb-1">Reporting User</h3>
                                    <p className="text-xs text-gray-400">
                                        Please provide details about why you're reporting this user. Our team will review your report.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-4 mb-6 text-red-400 text-sm text-center">
                            {errorMessage}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                Your Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your.email@example.com"
                                required
                                className="w-full bg-gray-900 border border-gray-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-neon/50 focus:ring-1 focus:ring-neon/20 transition-all placeholder:text-gray-600"
                            />
                        </div>

                        {/* Subject */}
                        <div>
                            <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
                                Subject
                            </label>
                            <input
                                id="subject"
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="What can we help with?"
                                required
                                className="w-full bg-gray-900 border border-gray-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-neon/50 focus:ring-1 focus:ring-neon/20 transition-all placeholder:text-gray-600"
                            />
                        </div>

                        {/* Message */}
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                                Message
                            </label>
                            <textarea
                                id="message"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Tell us more..."
                                required
                                rows={8}
                                className="w-full bg-gray-900 border border-gray-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-neon/50 focus:ring-1 focus:ring-neon/20 transition-all placeholder:text-gray-600 resize-none"
                            />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-neon hover:bg-neon/90 text-white font-medium py-3.5 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(255,0,127,0.3)] disabled:opacity-50 disabled:pointer-events-none"
                        >
                            <div className="flex items-center justify-center gap-2">
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <MessageSquare className="w-5 h-5" />
                                        Send Message
                                    </>
                                )}
                            </div>
                        </button>
                    </form>

                    {/* Info */}
                    <div className="mt-8 p-4 bg-gray-900/40 border border-gray-800/50 rounded-xl space-y-3">
                        <p className="text-xs text-gray-500 text-center">
                            We typically respond within 24-48 hours. For urgent matters, please include "URGENT" in the subject line.
                        </p>
                        <p className="text-xs text-gray-500 text-center">
                            Prefer email? Reach us directly at{' '}
                            <a href="mailto:othrhalff@gmail.com" className="text-neon hover:underline">
                                othrhalff@gmail.com
                            </a>
                            {' '}— this is also our official Grievance Officer contact for privacy requests.
                        </p>
                        <nav aria-label="Helpful links" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-2 border-t border-gray-800/60 text-xs text-gray-400">
                            <a href="/faq" className="hover:text-white transition-colors">FAQ</a>
                            <a href="/how-verification-works" className="hover:text-white transition-colors">Verification</a>
                            <a href="/safety" className="hover:text-white transition-colors">Safety</a>
                            <a href="/privacy" className="hover:text-white transition-colors">Privacy</a>
                            <a href="/guidelines" className="hover:text-white transition-colors">Guidelines</a>
                            <a href="/campus" className="hover:text-white transition-colors">Campuses</a>
                            <a href="/confessions" className="hover:text-white transition-colors">Confessions</a>
                        </nav>
                    </div>
                </div>
            </div>
        </main>
    );
};
