import React, { useEffect, useRef } from 'react';
import { X, Heart, User, BadgeCheck } from 'lucide-react';
import { getOptimizedUrl, handleImageError } from '../utils/image';

export interface ProfileData {
    id: string;
    anonymousId: string;
    realName?: string;
    avatar: string;
    university: string;
    year: string;
    branch: string;
    bio?: string;
    interests?: string[];
    isVerified?: boolean;
}

interface ProfilePreviewModalProps {
    profile: ProfileData;
    onClose: () => void;
    children: React.ReactNode;
}

export const ProfilePreviewModal: React.FC<ProfilePreviewModalProps> = ({ profile, onClose, children }) => {
    const dialog = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const element = dialog.current!;
        element.showModal();
        return () => element.close();
    }, []);

    return (
        <dialog ref={dialog} aria-label="Profile preview" onCancel={onClose}
            onClick={event => { if (event.target === event.currentTarget) onClose(); }}
            className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90dvh] overflow-y-auto rounded-[2rem] bg-gray-900 text-white backdrop:bg-black/80">
            <div className="relative">
                {/* Close Button */}
                <button
                    aria-label="Close profile"
                    onClick={onClose}
                    className="absolute top-6 right-6 z-10 p-2 bg-black/60 backdrop-blur rounded-full text-gray-400 hover:text-white hover:bg-black/80 transition-all border border-gray-700"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Header with Image */}
                <div className="relative h-[min(40dvh,24rem)] overflow-hidden">
                    <img
                        src={getOptimizedUrl(profile.avatar, 600)}
                        alt="Profile"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={handleImageError}
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-900" />

                    {/* Name Badge at Bottom */}
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-3xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                                {profile.anonymousId}
                            </h2>
                            {profile.isVerified && (
                                <BadgeCheck className="w-6 h-6 drop-shadow-[0_0_6px_rgba(96,165,250,0.8)]" style={{ color: '#60a5fa' }} />
                            )}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Year & Branch */}
                    <div className="flex flex-wrap gap-2">
                        <span className="px-4 py-2 bg-gray-800 rounded-full text-sm border border-gray-700 text-gray-300">
                            {profile.year}
                        </span>
                        <span className="px-4 py-2 bg-gray-800 rounded-full text-sm border border-gray-700 text-gray-300">
                            {profile.branch}
                        </span>
                    </div>

                    {/* Bio */}
                    {profile.bio && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase mb-2 flex items-center gap-2">
                                <User className="w-4 h-4" />
                                About
                            </h3>
                            <p className="text-gray-300 break-words leading-relaxed text-base">
                                "{profile.bio}"
                            </p>
                        </div>
                    )}

                    {/* Interests */}
                    {profile.interests && profile.interests.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-gray-500 uppercase mb-3 flex items-center gap-2">
                                <Heart className="w-4 h-4" />
                                Interests
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {profile.interests.map((interest, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1.5 bg-black/40 border border-gray-700 rounded-full text-xs font-bold text-gray-300"
                                    >
                                        #{interest}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                </div>
                <div className="sticky bottom-0 p-4 bg-gray-900 border-t border-white/10">
                    {children}
                </div>
            </div>
        </dialog>
    );
};
