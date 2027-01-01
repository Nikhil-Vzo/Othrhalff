import express from 'express';
import { createClient } from '@supabase/supabase-js';
import { verifySupabaseToken } from '../middleware/auth.js';

const router = express.Router();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// SCALING FIX: module-level singleton instead of per-request createClient()
// (per-request construction + service-key parsing burned ~0.5-2ms CPU/request).
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
let supabaseAdmin = null;
function getSupabaseAdmin() {
  if (!supabaseAdmin) {
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Supabase credentials missing in server env (Check SUPABASE_SERVICE_ROLE_KEY)');
    }
    supabaseAdmin = createClient(supabaseUrl, supabaseKey);
  }
  return supabaseAdmin;
}

// Accept Match API (uses Service Role Key to bypass RLS)
router.post('/accept-match', verifySupabaseToken, async (req, res) => {
  try {
    const { myId, targetId } = req.body;

    // Security: ensure the requesting user is acting as themselves
    if (!myId || !targetId) {
      return res.status(400).json({ error: 'Missing myId or targetId' });
    }
    if (req.userId !== myId) {
      return res.status(403).json({ error: 'Forbidden: You cannot act as another user' });
    }

    // SECURITY FIX: validate ids as UUIDs — previously arbitrary strings were
    // upserted into swipes, polluting matching data (spam/harassment vector).
    if (typeof myId !== 'string' || typeof targetId !== 'string' || !UUID_RE.test(myId) || !UUID_RE.test(targetId)) {
      return res.status(400).json({ error: 'Invalid user id format' });
    }

    if (myId.toLowerCase() === targetId.toLowerCase()) {
      return res.status(400).json({ error: 'Cannot match with yourself' });
    }

    // The RPC validates reciprocity, saves the swipe and confirms the chat
    // in one transaction. Never accept an actor ID from an unverified payload.
    const { data: matchId, error } = await getSupabaseAdmin().rpc('accept_swipe_match', {
      actor: req.userId, sender: targetId
    });
    if (error) {
      if (error.code === 'P0001') {
        return res.status(409).json({ error: 'Match not confirmed' });
      }
      throw error;
    }
    if (!matchId) return res.status(403).json({ error: 'Match unavailable' });
    res.json({ success: true, matchId, message: 'Match accepted' });
  } catch (error) {
    console.error('Error accepting match:', error);
    res.status(500).json({ error: 'Could not confirm match' });
  }
});

// A push can outlive the session or the request. An old action should only
// dismiss the specific incoming like, never a newer request from that sender.
router.post('/ignore-like', verifySupabaseToken, async (req, res) => {
  const { myId, targetId, notificationId } = req.body ?? {};
  if (myId !== req.userId) return res.status(403).json({ error: 'Account changed' });
  if (![myId, targetId, notificationId].every(id => typeof id === 'string' && UUID_RE.test(id)) ||
      myId.toLowerCase() === targetId.toLowerCase()) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  try {
    const { data, error } = await getSupabaseAdmin().from('notifications').delete()
      .eq('user_id', req.userId).eq('from_user_id', targetId)
      .eq('type', 'like').eq('id', notificationId).select('id');
    if (error) throw error;
    if (!data?.length) return res.status(409).json({ error: 'Request no longer available' });
    return res.json({ success: true });
  } catch {
    return res.status(503).json({ error: 'Could not dismiss this request' });
  }
});

export default router;
