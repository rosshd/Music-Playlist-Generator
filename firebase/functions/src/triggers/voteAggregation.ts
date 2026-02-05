import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();

/**
 * Trigger: On vote creation/update/delete
 * Recomputes the voteCount for the associated proposal
 */
export const onVoteWrite = functions.firestore
  .document('rooms/{roomId}/votes/{voteId}')
  .onWrite(async (change, context) => {
    const { roomId, voteId } = context.params;
    
    // Extract proposalId from voteId (format: proposalId_uid)
    const proposalId = voteId.split('_')[0];
    
    // Get all votes for this proposal
    const votesSnapshot = await db
      .collection('rooms')
      .doc(roomId)
      .collection('votes')
      .where('proposalId', '==', proposalId)
      .get();
    
    // Calculate total
    let voteCount = 0;
    votesSnapshot.forEach(doc => {
      const vote = doc.data();
      voteCount += vote.value || 0;
    });
    
    // Update proposal
    await db
      .collection('rooms')
      .doc(roomId)
      .collection('proposals')
      .doc(proposalId)
      .update({
        voteCount,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    
    console.log(`Updated voteCount for proposal ${proposalId}: ${voteCount}`);
  });

/**
 * Trigger: On proposal status change to approved
 * If room is in live sync mode, queue Spotify sync
 */
export const onProposalApproved = functions.firestore
  .document('rooms/{roomId}/proposals/{proposalId}')
  .onUpdate(async (change, context) => {
    const { roomId, proposalId } = context.params;
    const before = change.before.data();
    const after = change.after.data();
    
    // Only trigger if status changed to approved
    if (before.status !== 'approved' && after.status === 'approved') {
      // Get room data
      const roomDoc = await db.collection('rooms').doc(roomId).get();
      const room = roomDoc.data();
      
      if (room?.syncMode === 'live' && room?.spotifyPlaylistId) {
        // TODO: Queue Spotify playlist update
        console.log(`Proposal ${proposalId} approved, queueing Spotify sync for room ${roomId}`);
      }
    }
  });

/**
 * Trigger: On member presence update
 * Updates lastActiveAt timestamp
 */
export const onMemberActivity = functions.firestore
  .document('rooms/{roomId}/members/{uid}')
  .onWrite(async (change, context) => {
    const { roomId, uid } = context.params;
    
    // Update user's global presence
    await db.collection('users').doc(uid).update({
      lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  });