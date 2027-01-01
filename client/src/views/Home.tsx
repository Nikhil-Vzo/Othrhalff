"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import type { UserProfile } from '../types';
import { useSwipeDeck } from '../hooks/useSwipeDeck';
import { useRouter as useNavigate } from 'next/navigation';
import { BellIcon, LockIcon } from '../layouts/NavIcons';
import motion from '../layouts/SidebarMotion.module.css';
import { Heart, X, Check, MapPin, GraduationCap, Ghost, BadgeCheck, School, Globe, Hand } from 'lucide-react';
import { getOptimizedUrl, handleImageError } from '../utils/image';
import { ProfileReminder } from '../components/ProfileReminder';
import { profileAge } from '../lib/profileAge';
import { PLAYGROUND_CONFIG } from '../constants';

import { getRandomQuote } from '../data/loadingQuotes';


export const Home: React.FC = () => {
    const { currentUser } = useAuth();
    return currentUser ? <HomeDeck key={currentUser.id} currentUser={currentUser} /> : null;
};

const HomeDeck = ({ currentUser }: { currentUser: UserProfile }) => {
    const [quote] = useState(getRandomQuote());
    const dragXRef = useRef(0);
    const dragYRef = useRef(0);
    const startXRef = useRef(0);
    const startYRef = useRef(0);
    const isDraggingRef = useRef(false);
    const animationFrame = useRef<number | null>(null);

    // Element refs
    const cardGlowRef = useRef<HTMLDivElement>(null);
    const likeStampRef = useRef<HTMLDivElement>(null);
    const nopeStampRef = useRef<HTMLDivElement>(null);
    const bgBlob1Ref = useRef<HTMLDivElement>(null);
    const bgBlob2Ref = useRef<HTMLDivElement>(null);

    const [pullDistance, setPullDistance] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const pullStartY = useRef<number | null>(null);

    const [filterMode, setFilterMode] = useState<'campus' | 'global'>('campus');
    const navigate = useNavigate();
    const { unreadCount } = useNotifications();
    const { queue, isLoading, isRecycleMode, refresh, feedError, beginSwipe, isFlying,
        pending, failed, retry, showSuccessBurst } = useSwipeDeck(currentUser, filterMode);
    const [currentProfile, nextProfile, thirdProfile] = queue;
    const cardRef = useRef<HTMLDivElement>(null);
    const [showTutorial, setShowTutorial] = useState(false);

    useEffect(() => {
        return () => {
            if (animationFrame.current !== null) cancelAnimationFrame(animationFrame.current);
        };
    }, []);

    useEffect(() => {
        try {
            const hasSeen = localStorage.getItem('hasSeenSwipeTutorial');
            if (!hasSeen) {
                setShowTutorial(true);
            }
        } catch (e) {
            console.warn('Failed to access localStorage:', e);
            setShowTutorial(true);
        }
    }, []);

    const dismissTutorial = () => {
        try {
            localStorage.setItem('hasSeenSwipeTutorial', 'true');
        } catch (e) {
            console.warn('Failed to write to localStorage:', e);
        }
        setShowTutorial(false);
    };

    useEffect(() => {
        // Warm the same resized image the next card will actually render.
        for (const profile of queue.slice(1, 5)) {
            if (profile.avatar) new Image().src = getOptimizedUrl(profile.avatar, 1024);
        }
    }, [queue]);

    // Reset DOM transforms, stamps, and state when active profile changes
    useEffect(() => {
        dragXRef.current = 0;
        dragYRef.current = 0;
        isDraggingRef.current = false;
        if (cardRef.current) {
            cardRef.current.style.transition = 'none';
            cardRef.current.style.transform = 'translateX(0px) translateY(0px) rotateY(0deg) rotateZ(0deg) scale(1)';
            cardRef.current.style.cursor = 'grab';
        }
        if (likeStampRef.current) {
            likeStampRef.current.style.opacity = '0';
            likeStampRef.current.style.transform = 'scale(0.8) rotate(-12deg)';
        }
        if (nopeStampRef.current) {
            nopeStampRef.current.style.opacity = '0';
            nopeStampRef.current.style.transform = 'scale(0.8) rotate(12deg)';
        }
        if (cardGlowRef.current) {
            cardGlowRef.current.style.boxShadow = 'none';
        }
    }, [currentProfile?.id]);

    // Attach non-passive touchmove to card for reliable preventDefault on mobile
    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;
        const onTouchMove = (e: TouchEvent) => {
            if (isDraggingRef.current) {
                e.preventDefault();
            }
        };
        card.addEventListener('touchmove', onTouchMove, { passive: false });
        return () => card.removeEventListener('touchmove', onTouchMove);
    }, [currentProfile]);

    const handleGlobalTouchStart = (e: React.TouchEvent) => {
        pullStartY.current = e.touches[0].clientY;
    };

    const handleGlobalTouchMove = (e: React.TouchEvent) => {
        if (!pullStartY.current) return;
        const currentY = e.touches[0].clientY;
        const deltaY = currentY - pullStartY.current;
        
        if (deltaY > 0 && !isRefreshing) {
            setPullDistance(Math.min(deltaY * 0.5, 90));
        }
    };

    const handleGlobalTouchEnd = async () => {
        if (!pullStartY.current) return;
        if (pullDistance > 60 && !isRefreshing) {
            setIsRefreshing(true);
            setPullDistance(60); 
            await refresh(isRecycleMode);
            setIsRefreshing(false);
            setPullDistance(0);
        } else {
            setPullDistance(0);
        }
        pullStartY.current = null;
    };

    const updateDOM = () => {
        animationFrame.current = null;
        
        const dragX = dragXRef.current;
        const dragY = dragYRef.current;
        const isDragging = isDraggingRef.current;

        const rotateY = typeof window !== 'undefined' ? (dragX / window.innerWidth) * 25 : 0;
        const rotateZ = typeof window !== 'undefined' ? (dragX / window.innerWidth) * 15 : 0;
        const scale = isDragging ? 1.02 : 1;
        const likeOpacity = Math.max(0, Math.min((dragX - 30) / 80, 1));
        const nopeOpacity = Math.max(0, Math.min((-dragX - 30) / 80, 1));

        // Apply transformations to Active Card
        if (cardRef.current) {
            cardRef.current.style.transform = `translateX(${dragX}px) translateY(${dragY}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
            cardRef.current.style.transition = isDragging ? 'none' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
            cardRef.current.style.cursor = isDragging ? 'grabbing' : 'grab';
        }

        // Apply box shadow to Card Glow
        if (cardGlowRef.current) {
            cardGlowRef.current.style.boxShadow = dragX > 50
                ? 'inset 0 0 80px rgba(34,197,94,0.4), 0 0 60px rgba(34,197,94,0.3)'
                : dragX < -50
                    ? 'inset 0 0 80px rgba(239,68,68,0.4), 0 0 60px rgba(239,68,68,0.3)'
                    : 'none';
        }

        // Apply stamps opacity & scale
        if (likeStampRef.current) {
            likeStampRef.current.style.opacity = String(likeOpacity);
            likeStampRef.current.style.transform = `scale(${0.8 + likeOpacity * 0.4}) rotate(-12deg)`;
        }
        if (nopeStampRef.current) {
            nopeStampRef.current.style.opacity = String(nopeOpacity);
            nopeStampRef.current.style.transform = `scale(${0.8 + nopeOpacity * 0.4}) rotate(12deg)`;
        }

        // Apply transformations to Background Blobs
        if (bgBlob1Ref.current) {
            bgBlob1Ref.current.style.background = dragX > 50
                ? 'radial-gradient(circle, rgba(34,197,94,0.15) 0%, transparent 70%)'
                : dragX < -50
                    ? 'radial-gradient(circle, rgba(239,68,68,0.15) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(255,0,127,0.08) 0%, transparent 70%)';
            bgBlob1Ref.current.style.transform = `translate(${dragX * 0.1}px, ${dragY * 0.1}px)`;
        }
        if (bgBlob2Ref.current) {
            bgBlob2Ref.current.style.transform = `translate(${-dragX * 0.05}px, ${-dragY * 0.05}px)`;
        }
    };

    const scheduleUpdate = () => {
        if (animationFrame.current === null) animationFrame.current = requestAnimationFrame(updateDOM);
    };

    // Enhanced touch handlers with spring physics feel
    const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
        if ('touches' in e) e.stopPropagation();
        if (isFlying()) return;
        if ('touches' in e && e.touches.length !== 1) return cancelDrag();
        if ('button' in e && e.button !== 0) return;
        isDraggingRef.current = true;
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
        startXRef.current = clientX;
        startYRef.current = clientY;
    };

    const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
        if ('touches' in e) e.stopPropagation();
        if (!isDraggingRef.current) return;
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

        const deltaX = clientX - startXRef.current;
        const deltaY = clientY - startYRef.current;

        // Spring-like resistance at edges
        const resistance = 0.8;
        dragXRef.current = deltaX * resistance;
        dragYRef.current = deltaY * 0.3;

        scheduleUpdate();
    };

    const cancelDrag = () => {
        isDraggingRef.current = false;
        dragXRef.current = 0;
        dragYRef.current = 0;
        updateDOM();
    };

    const endSwipe = (e?: React.TouchEvent | React.MouseEvent) => {
        if (e && 'touches' in e) e.stopPropagation();
        if (!isDraggingRef.current) return;
        if (animationFrame.current !== null) {
            cancelAnimationFrame(animationFrame.current);
            animationFrame.current = null;
        }
        // A quick flick can finish before a touchmove reaches React.
        const end = e && 'changedTouches' in e && e.changedTouches?.[0];
        const dx = end ? end.clientX - startXRef.current : dragXRef.current / 0.8;
        const dy = end ? end.clientY - startYRef.current : dragYRef.current / 0.3;
        const width = cardRef.current?.getBoundingClientRect().width || Math.min(window.innerWidth, 420);
        if (Math.abs(dx) < width * 0.25 || Math.abs(dx) <= Math.abs(dy)) {
            cancelDrag();
            return;
        }
        handleSwipe(dx > 0 ? 'right' : 'left');
    };

    const handleSwipe = (direction: 'left' | 'right') => {
        if (!currentProfile || isFlying()) return;
        if (!beginSwipe(currentProfile, direction === 'right' ? 'like' : 'pass')) {
            cancelDrag();
            return;
        }

        // Cinematic exit animation
        const offScreenX = direction === 'right' ? window.innerWidth * 1.5 : -window.innerWidth * 1.5;
        const offScreenY = direction === 'right' ? -80 : 80;
        
        dragXRef.current = offScreenX;
        dragYRef.current = offScreenY;
        isDraggingRef.current = false;
        
        if (cardRef.current) {
            const rotateY = (offScreenX / window.innerWidth) * 25;
            const rotateZ = (offScreenX / window.innerWidth) * 15;
            cardRef.current.style.transition = 'transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1)';
            cardRef.current.style.transform = `translateX(${offScreenX}px) translateY(${offScreenY}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(1.02)`;
        }
        
        if (bgBlob1Ref.current) {
            bgBlob1Ref.current.style.transform = 'translate(0px, 0px)';
        }
        if (bgBlob2Ref.current) {
            bgBlob2Ref.current.style.transform = 'translate(0px, 0px)';
        }

        // Keep stamps visible and styled during the entire card exit flight
        if (direction === 'right') {
            if (likeStampRef.current) {
                likeStampRef.current.style.opacity = '1';
                likeStampRef.current.style.transform = 'scale(1.25) rotate(-12deg)';
            }
            if (nopeStampRef.current) {
                nopeStampRef.current.style.opacity = '0';
            }
            if (cardGlowRef.current) {
                cardGlowRef.current.style.boxShadow = 'inset 0 0 80px rgba(34,197,94,0.45), 0 0 60px rgba(34,197,94,0.35)';
            }
        } else {
            if (nopeStampRef.current) {
                nopeStampRef.current.style.opacity = '1';
                nopeStampRef.current.style.transform = 'scale(1.25) rotate(12deg)';
            }
            if (likeStampRef.current) {
                likeStampRef.current.style.opacity = '0';
            }
            if (cardGlowRef.current) {
                cardGlowRef.current.style.boxShadow = 'inset 0 0 80px rgba(239,68,68,0.45), 0 0 60px rgba(239,68,68,0.35)';
            }
        }

    };

    return (
        <div 
            className="h-full w-full bg-transparent flex flex-col relative overflow-hidden select-none touch-none"
            onTouchStart={handleGlobalTouchStart}
            onTouchMove={handleGlobalTouchMove}
            onTouchEnd={handleGlobalTouchEnd}
        >
            {isRecycleMode && !isLoading && (
                <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 animate-fade-in">
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-yellow-500/10 backdrop-blur-md rounded-full border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.2)] text-yellow-400 text-[11px] font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>
                        Reviewing Skipped
                        <button
                            onClick={() => refresh(false, true)}
                            className="ml-2 px-3 py-0.5 bg-yellow-500 hover:bg-yellow-400 text-black text-[10px] font-black rounded-full transition-all active:scale-95 uppercase tracking-normal"
                        >
                            Exit
                        </button>
                    </div>
                </div>
            )}

            {/* === REACTIVE BACKGROUND === */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {/* Reactive blob - shifts with swipe direction */}
                <div
                    ref={bgBlob1Ref}
                    className="absolute top-[-30%] left-[-30%] w-[80%] h-[80%] rounded-full blur-[120px] transition-all duration-500 ease-out"
                    style={{
                        background: 'radial-gradient(circle, rgba(255,0,127,0.08) 0%, transparent 70%)'
                    }}
                />

                {/* Secondary ambient blob */}
                <div
                    ref={bgBlob2Ref}
                    className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full blur-[100px] bg-gradient-to-t from-purple-900/10 to-transparent transition-transform duration-700"
                />

                {/* Floating particles */}
                <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-neon/40 rounded-full animate-float-up" style={{ animationDelay: '0s' }} />
                <div className="absolute top-1/3 right-1/3 w-0.5 h-0.5 bg-purple-400/40 rounded-full animate-float-up" style={{ animationDelay: '2s' }} />
                <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-blue-400/30 rounded-full animate-float-up" style={{ animationDelay: '4s' }} />
            </div>

            {/* === SUCCESS BURST EFFECT === */}
            {showSuccessBurst && (
                <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
                    <div className="relative">
                        {[...Array(12)].map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-3 h-3 bg-neon rounded-full animate-burst-out"
                                style={{
                                    transform: `rotate(${i * 30}deg) translateY(-20px)`,
                                    animationDelay: `${i * 30}ms`
                                }}
                            />
                        ))}
                        <Heart className="w-16 h-16 text-neon fill-neon animate-pulse-fast drop-shadow-[0_0_30px_rgba(255,0,127,0.8)]" />
                    </div>
                </div>
            )}

            {/* === TOP HEADER === */}
            <div className="w-full px-5 py-4 flex flex-col items-end gap-1.5 z-30 relative">

                <div className="flex items-center gap-3">
                    {/* Premium Filter Toggle */}
                    <div className="flex bg-black/60 backdrop-blur-2xl rounded-full p-1 border border-white/10 shadow-2xl">
                        <button
                            onClick={() => setFilterMode('campus')}
                            title="Campus Mode: Only show students from your campus"
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase transition-all duration-300 ${filterMode === 'campus'
                                ? 'bg-gradient-to-r from-neon to-pink-600 text-white shadow-[0_0_20px_rgba(255,0,127,0.4)]'
                                : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            <School className="w-3.5 h-3.5" />
                            Campus
                        </button>
                        <button
                            onClick={() => setFilterMode('global')}
                            title="Global Mode: Show students from other universities"
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase transition-all duration-300 ${filterMode === 'global'
                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]'
                                : 'text-gray-500 hover:text-gray-300'
                                }`}
                        >
                            <Globe className="w-3.5 h-3.5" />
                            Global
                        </button>
                    </div>

                    {/* Notification Button */}
                    <button
                        onClick={() => navigate.push('/notifications')}
                        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
                        className={`${motion.control} relative p-2.5 bg-black/60 backdrop-blur-2xl rounded-full border border-white/10 text-gray-400 hover:text-neon transition-colors hover:border-neon/30`}
                    >
                        <BellIcon className="w-5 h-5" aria-hidden="true" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-neon text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-black animate-pulse">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>
                </div>
            </div>

            {currentUser && !isLoading && !isRecycleMode && !(showTutorial && currentProfile) && (
                <ProfileReminder key={currentUser.id} user={currentUser} />
            )}

            {failed && (
                <div role="alert" className="z-30 mx-4 mb-2 flex items-center justify-between gap-3 rounded-2xl border border-rose-300/25 bg-zinc-900 px-4 text-sm text-white">
                    <span>Couldn’t confirm your {failed.action} for {failed.name}.</span>
                    <button onClick={() => retry(failed)} className="min-h-11 shrink-0 font-bold text-pink-300">Retry {failed.action}</button>
                </div>
            )}

            {/* === MAIN CONTENT === */}
            <div 
                className="flex-1 flex flex-col items-center justify-center relative w-full px-4 min-h-0 pb-20 md:pb-0"
                style={{
                    transform: `translateY(${pullDistance}px)`,
                    transition: pullDistance === 0 || isRefreshing ? 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none'
                }}
            >
                {/* Pull-to-refresh Loader */}
                <div 
                    className="absolute top-[-36px] left-1/2 -translate-x-1/2 z-50 pointer-events-none flex items-center justify-center transition-all duration-200"
                    style={{
                        opacity: pullDistance > 0 || isRefreshing ? 1 : 0,
                    }}
                >
                    <div className="w-8 h-8 flex items-center justify-center bg-black/80 backdrop-blur-md rounded-full border border-white/10 p-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                        <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                            className={`w-5 h-5 transition-colors duration-300 ${isRecycleMode 
                                ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]' 
                                : 'text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]' 
                            } ${isRefreshing ? 'animate-draw-loop' : ''}`}
                        >
                            <path pathLength="100" style={{ strokeDasharray: 100, strokeDashoffset: isRefreshing ? undefined : Math.max(0, 100 - (pullDistance / 60) * 100), transition: !isRefreshing ? 'stroke-dashoffset 0.1s linear' : 'none' }} d="M9 10h.01"/>
                            <path pathLength="100" style={{ strokeDasharray: 100, strokeDashoffset: isRefreshing ? undefined : Math.max(0, 100 - (pullDistance / 60) * 100), transition: !isRefreshing ? 'stroke-dashoffset 0.1s linear' : 'none' }} d="M15 10h.01"/>
                            <path pathLength="100" style={{ strokeDasharray: 100, strokeDashoffset: isRefreshing ? undefined : Math.max(0, 100 - (pullDistance / 60) * 100), transition: !isRefreshing ? 'stroke-dashoffset 0.1s linear' : 'none' }} d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>
                        </svg>
                    </div>
                </div>

                {/* LOADING STATE - Skeleton Card */}
                {isLoading ? (
                    <div
                        className="relative w-full h-full flex items-center justify-center"
                        style={{ perspective: '1200px' }}
                    >
                        <div className="relative w-full max-w-[360px] md:max-w-[420px] h-full max-h-[580px] md:max-h-[620px]">
                            {/* Skeleton Card */}
                            <div className="absolute top-0 bottom-24 inset-x-0 rounded-[28px] overflow-hidden z-10 shadow-[0_25px_80px_-15px_rgba(0,0,0,0.9)] bg-gray-900 border border-gray-800">
                                {/* Skeleton Image */}
                                <div className="w-full h-full bg-gradient-to-b from-gray-800 to-gray-900 animate-pulse" />

                                {/* Skeleton Gradient Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-40% to-black pointer-events-none" />

                                {/* Loading Quote */}
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6 text-center z-20">
                                    <p className="text-white/70 font-serif italic text-lg animate-pulse bg-black/60 px-6 py-3 rounded-full backdrop-blur-md shadow-2xl border border-white/10">“{quote}”</p>
                                </div>

                                {/* Skeleton Text at Bottom */}
                                <div className="absolute bottom-0 inset-x-0 p-5 space-y-3">
                                    {/* Name skeleton */}
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-32 bg-gray-700 rounded-lg animate-pulse" />
                                        <div className="h-6 w-10 bg-gray-700 rounded-lg animate-pulse" />
                                    </div>
                                    {/* University skeleton */}
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 bg-gray-700 rounded animate-pulse" />
                                        <div className="h-4 w-48 bg-gray-700 rounded animate-pulse" />
                                    </div>
                                    {/* Distance skeleton */}
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 bg-gray-700 rounded animate-pulse" />
                                        <div className="h-4 w-24 bg-gray-700 rounded animate-pulse" />
                                    </div>
                                </div>
                            </div>

                            {/* Skeleton Action Buttons */}
                            <div className="absolute bottom-2 inset-x-0 flex justify-center gap-6 z-20 h-20 items-center">
                                <div className="w-16 h-16 bg-gray-800 rounded-full animate-pulse border border-gray-700" />
                                <div className="w-16 h-16 bg-gray-800 rounded-full animate-pulse border border-gray-700" />
                            </div>
                        </div>
                    </div>
                ) : !currentProfile && feedError ? (
                    <div className="text-center z-20" role="alert">
                        <p className="mb-4 text-white">Couldn’t load profiles. Check your connection.</p>
                        <button className="rounded-full bg-neon px-6 py-3 font-bold text-white"
                            onClick={() => refresh(isRecycleMode, true)}>
                            Try again
                        </button>
                    </div>
                ) : !currentProfile ? (
                    <section
                        aria-labelledby="empty-feed-title"
                        className="z-20 max-h-full w-full max-w-sm overflow-y-auto px-5 py-3 text-center"
                    >
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-gray-700 bg-gradient-to-br from-gray-900 to-gray-800 shadow-2xl" aria-hidden="true">
                            <Ghost className="h-10 w-10 text-gray-400" />
                        </div>
                        <h2 id="empty-feed-title" className="mb-3 text-xl font-black uppercase tracking-tight text-white">
                            {filterMode === 'campus' ? 'Campus Quiet' : 'You’re all caught up'}
                        </h2>
                        <p className="mx-auto mb-7 max-w-xs break-words text-sm leading-relaxed text-gray-400">
                            {filterMode === 'campus'
                                ? <>No new profiles at {currentUser?.university || 'your college'}. Try Global to meet students from other colleges.</>
                                : 'Check back later or revisit someone you skipped.'}
                        </p>
                        <div className="mx-auto flex max-w-[280px] flex-col gap-3">
                            {filterMode === 'campus' && (
                                <button
                                    onClick={() => setFilterMode('global')}
                                    className="min-h-11 rounded-full bg-gradient-to-r from-neon to-purple-600 px-6 py-3 text-sm font-bold text-white hover:shadow-[0_0_30px_rgba(255,0,127,0.4)] motion-safe:transition-all motion-safe:hover:scale-105 motion-safe:active:scale-95"
                                >
                                    Explore Global
                                </button>
                            )}
                            <button
                                onClick={() => refresh(true, true)}
                                disabled={pending > 0}
                                className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-bold text-gray-300 hover:border-gray-500 hover:bg-gray-700 hover:text-white motion-safe:transition-all motion-safe:hover:scale-105 motion-safe:active:scale-95"
                            >
                                <Ghost className="h-4 w-4" aria-hidden="true" /> {pending ? 'Saving your swipes…' : 'Review skipped profiles'}
                            </button>
                            {isRecycleMode && (
                                <p role="status" className="text-xs leading-relaxed text-zinc-400">No more skipped profiles to review.</p>
                            )}
                        </div>
                    </section>
                ) : (
                    /* === CARD CONTAINER === */
                    <div
                        className="relative w-full h-full flex items-center justify-center"
                        style={{ perspective: '1200px' }}
                    >
                        {/* Main Card Area */}
                        <div className="relative w-full max-w-[360px] md:max-w-[420px] h-full max-h-[580px] md:max-h-[620px]">

                            {/* Background card stack */}
                            {thirdProfile && (
                                <div className="absolute top-6 bottom-20 inset-x-0 bg-gray-900/50 rounded-[28px] transform scale-[0.88] translate-y-6 opacity-30 border border-gray-800/50 pointer-events-none overflow-hidden blur-[1px]">
                                    <img src={getOptimizedUrl(thirdProfile.avatar, 1024)} className="w-full h-full object-cover opacity-40 grayscale" alt="" aria-hidden="true" referrerPolicy="no-referrer" onError={handleImageError} />
                                </div>
                            )}
                            {nextProfile && (
                                <div className="absolute top-3 bottom-16 inset-x-0 bg-gray-900/80 rounded-[28px] transform scale-[0.94] translate-y-3 opacity-50 border border-gray-800 pointer-events-none overflow-hidden">
                                    <img src={getOptimizedUrl(nextProfile.avatar, 1024)} className="w-full h-full object-cover opacity-60 grayscale-[50%]" alt="" aria-hidden="true" referrerPolicy="no-referrer" onError={handleImageError} />
                                </div>
                            )}

                            {/* === ACTIVE CARD === */}
                            <div
                                key={currentProfile.id}
                                ref={cardRef}
                                onTouchStart={handleTouchStart}
                                onTouchMove={handleTouchMove}
                                onTouchEnd={endSwipe}
                                onTouchCancel={cancelDrag}
                                onMouseDown={handleTouchStart}
                                onMouseMove={handleTouchMove}
                                onMouseUp={endSwipe}
                                onMouseLeave={() => isDraggingRef.current && endSwipe()}
                                style={{
                                    transformStyle: 'preserve-3d',
                                    transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                    cursor: 'grab'
                                }}
                                className="absolute top-0 bottom-24 inset-x-0 rounded-[28px] overflow-hidden z-10 shadow-[0_25px_80px_-15px_rgba(0,0,0,0.9)]"
                            >
                                {/* Card glow */}
                                <div
                                    ref={cardGlowRef}
                                    className="absolute inset-0 z-20 pointer-events-none rounded-[28px] transition-all duration-200"
                                />

                                {/* Image */}
                                <img
                                    src={getOptimizedUrl(currentProfile.avatar, 1024)}
                                    alt="Profile"
                                    className="w-full h-full object-cover pointer-events-none"
                                    draggable={false}
                                    referrerPolicy="no-referrer"
                                    onError={handleImageError}
                                />
                                <div className="absolute inset-0 bg-gradient-to-b from-black/5 via-transparent via-40% to-black pointer-events-none" />

                                {/* LIKE Stamp */}
                                <div
                                    ref={likeStampRef}
                                    className="absolute top-8 left-6 z-30 opacity-0 transition-all duration-200"
                                    style={{ transform: 'scale(0.8) rotate(-12deg)' }}
                                >
                                    <div className="border-[5px] border-green-400 text-green-400 font-black text-3xl px-3 py-1.5 rounded-lg bg-green-400/10 backdrop-blur-sm shadow-[0_0_40px_rgba(34,197,94,0.6)]">LIKE</div>
                                </div>

                                {/* NOPE Stamp */}
                                <div
                                    ref={nopeStampRef}
                                    className="absolute top-8 right-6 z-30 opacity-0 transition-all duration-200"
                                    style={{ transform: 'scale(0.8) rotate(12deg)' }}
                                >
                                    <div className="border-[5px] border-red-400 text-red-400 font-black text-3xl px-3 py-1.5 rounded-lg bg-red-400/10 backdrop-blur-sm shadow-[0_0_40px_rgba(239,68,68,0.6)]">NOPE</div>
                                </div>

                                {/* === TINDER-STYLE BOTTOM TEXT === */}
                                <div className="absolute bottom-0 inset-x-0 p-5 text-white pointer-events-none">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                                            {currentProfile.realName ? currentProfile.realName.split(' ')[0] : currentProfile.anonymousId}
                                        </h1>
                                        {profileAge(currentProfile) && (
                                            <span className="text-xl md:text-2xl font-normal text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                                                {profileAge(currentProfile)}
                                            </span>
                                        )}
                                        {currentProfile.gender && (
                                            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-white/90 drop-shadow-lg">
                                                {currentProfile.gender}
                                            </span>
                                        )}
                                        {currentProfile.isVerified && (
                                            <BadgeCheck className="w-5 h-5 drop-shadow-[0_0_6px_rgba(96,165,250,0.8)]" style={{ color: '#60a5fa' }} />
                                        )}
                                    </div>
                                    {filterMode === 'global' && currentProfile.university && (
                                        <div className="mt-1 flex items-center gap-2 text-sm text-white">
                                            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span className="line-clamp-2 break-words">{currentProfile.university}</span>
                                        </div>
                                    )}
                                    {(currentProfile.branch || currentProfile.year) && (
                                        <div className="flex items-center gap-2 mt-0.5 text-sm text-gray-300">
                                            <School className="w-4 h-4 drop-shadow-lg" />
                                            <span className="drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                                                {[currentProfile.branch, currentProfile.year].filter(Boolean).join(' • ')}
                                            </span>
                                        </div>
                                    )}
                                    {currentProfile.lookingFor && currentProfile.lookingFor.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                                            {currentProfile.lookingFor.slice(0, 2).map(tag => (
                                                <span key={tag} className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-neon/20 text-neon border border-neon/30 backdrop-blur-sm drop-shadow-lg">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* === ACTION BUTTONS (X & TICK) === */}
                            <div className="absolute bottom-1 inset-x-0 h-20 flex items-center justify-center gap-8 z-20 pointer-events-auto">
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleSwipe('left'); }}
                                    aria-label="Pass profile (X)"
                                    className="relative w-14 h-14 rounded-full bg-zinc-900/95 border-2 transition-all flex items-center justify-center backdrop-blur-md group border-red-500/50 hover:border-red-400 hover:bg-red-500/20 active:scale-90 text-red-500 shadow-[0_4px_25px_rgba(239,68,68,0.3)]"
                                >
                                    <X className="w-7 h-7 stroke-[3] group-hover:scale-110 transition-transform" />
                                </button>

                                {/* Like / Match (Tick / Check) */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSwipe('right');
                                    }}
                                    aria-label="Like profile (Tick)"
                                    className="w-14 h-14 rounded-full bg-zinc-900/90 border-2 border-green-500/50 hover:border-green-400 hover:bg-green-500/20 active:scale-90 transition-all flex items-center justify-center text-green-400 shadow-[0_4px_25px_rgba(34,197,94,0.3)] backdrop-blur-md group cursor-pointer"
                                >
                                    <Check className="w-7 h-7 stroke-[3] group-hover:scale-110 transition-transform" />
                                </button>
                            </div>
                            
                            {/* SWIPE TUTORIAL OVERLAY */}
                            {showTutorial && currentProfile && (
                                <div 
                                    className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-[28px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-500"
                                    onClick={dismissTutorial}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            dismissTutorial();
                                        }
                                    }}
                                    tabIndex={0}
                                    role="button"
                                    aria-label="Dismiss swipe tutorial. Tap anywhere or press space or enter to start."
                                >
                                    <div className="flex items-center gap-12 w-full px-8 justify-center">
                                        <div className="flex flex-col items-center gap-3 animate-swipe-left opacity-80">
                                            <div className="p-3 rounded-full bg-red-500/20 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
                                                <X className="w-8 h-8 text-red-500" />
                                            </div>
                                            <span className="font-black text-red-400 text-lg uppercase tracking-wider drop-shadow-md">Pass</span>
                                        </div>
                                        
                                        <div className="flex flex-col items-center gap-3 animate-swipe-right opacity-80">
                                            <div className="p-3 rounded-full bg-green-500/20 border border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                                                <Heart className="w-8 h-8 text-green-500" />
                                            </div>
                                            <span className="font-black text-green-400 text-lg uppercase tracking-wider drop-shadow-md">Like</span>
                                        </div>
                                    </div>
                                    
                                    <div className="absolute bottom-16 flex flex-col items-center gap-2">
                                        <Hand className="w-10 h-10 text-white/80 animate-swipe-hand" />
                                        <p className="text-white/90 font-bold bg-black/40 px-5 py-2.5 rounded-full border border-white/10 mt-2 backdrop-blur-md shadow-xl text-sm">
                                            Tap anywhere to start
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Playground Hop Floating Button (Bottom Left above Navbar — clean transparent graphic) */}
                <div className="fixed bottom-[70px] md:bottom-3.5 left-3.5 md:left-5 z-40 select-none pointer-events-auto">
                    <button
                        onClick={() => navigate.push('/playground')}
                        className={`${motion.control} ${motion.playEntry} relative flex items-center justify-center p-0 bg-transparent border-0 cursor-pointer`}
                        title={PLAYGROUND_CONFIG.isLocked ? "Campus Playground (Locked - Changing map design)" : "Enter Campus Playground"}
                        aria-label="Campus Playground"
                    >
                        <img 
                            src="/assets/hop.webp" 
                            alt="Campus Playground" 
                            className={`w-14 h-14 md:w-16 md:h-16 object-contain drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] ${PLAYGROUND_CONFIG.isLocked ? 'opacity-85' : ''}`}
                        />
                        {PLAYGROUND_CONFIG.isLocked && (
                            <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-neon text-[8px] font-black text-white uppercase tracking-wider shadow-[0_0_10px_#ff007f] flex items-center gap-0.5 border border-pink-300/40">
                                <LockIcon className="w-3 h-3" aria-hidden="true" />
                                <span>LOCKED</span>
                            </span>
                        )}
                    </button>
                </div>

                {/* Music GIF Floating Button (Bottom Right above Navbar — clean transparent graphic) */}
                <div className="fixed bottom-[70px] md:bottom-3.5 right-3.5 md:right-5 z-40 select-none pointer-events-auto">
                    <button
                        onClick={() => navigate.push('/sparx/music?room=Campus_PCO_247')}
                        className="group relative flex items-center justify-center p-0 bg-transparent border-0 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
                        title="Tune in to Sparx FM 24/7 Campus Radio"
                        aria-label="Sparx FM Campus Radio"
                    >
                        <img 
                            src="/assets/music.gif" 
                            alt="Sparx FM Music" 
                            className="w-14 h-14 md:w-16 md:h-16 object-contain drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)]"
                        />
                    </button>
                </div>
            </div>

            {/* CSS for custom animations */}
            <style>{`
                @keyframes draw-loop {
                    0% { stroke-dashoffset: 0; }
                    100% { stroke-dashoffset: 100; }
                }
                .animate-draw-loop path {
                    stroke-dasharray: 100;
                    animation: draw-loop 1.5s ease-in-out infinite alternate;
                }
                @keyframes burst-out {
                    0% { transform: rotate(var(--rotation)) translateY(-20px) scale(1); opacity: 1; }
                    100% { transform: rotate(var(--rotation)) translateY(-80px) scale(0); opacity: 0; }
                }
                .animate-burst-out {
                    animation: burst-out 0.6s ease-out forwards;
                }
                @keyframes pulse-fast {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.2); }
                }
                .animate-pulse-fast {
                    animation: pulse-fast 0.3s ease-in-out 2;
                }
                @keyframes swipe-hand {
                    0%, 100% { transform: translateX(0) translateY(0) rotate(0deg); }
                    25% { transform: translateX(-40px) translateY(10px) rotate(-15deg); }
                    50% { transform: translateX(0) translateY(0) rotate(0deg); }
                    75% { transform: translateX(40px) translateY(10px) rotate(15deg); }
                }
                .animate-swipe-hand {
                    animation: swipe-hand 3s ease-in-out infinite;
                }
                @keyframes swipe-left {
                    0%, 100% { transform: translateX(0); opacity: 0.5; }
                    25% { transform: translateX(-15px); opacity: 1; }
                    50% { transform: translateX(0); opacity: 0.5; }
                }
                @keyframes swipe-right {
                    0%, 100% { transform: translateX(0); opacity: 0.5; }
                    50% { transform: translateX(0); opacity: 0.5; }
                    75% { transform: translateX(15px); opacity: 1; }
                }
                .animate-swipe-left {
                    animation: swipe-left 3s ease-in-out infinite;
                }
                .animate-swipe-right {
                    animation: swipe-right 3s ease-in-out infinite;
                }
            `}</style>
            

        </div >
    );
};
