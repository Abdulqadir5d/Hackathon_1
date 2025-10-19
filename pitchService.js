import { 
    db,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from './firebase.js'

class PitchService {
    static async savePitch(pitchData) {
        try {
            console.log('Saving pitch for user:', pitchData.userId);
            
            const pitchRef = doc(collection(db, 'pitches'));
            const pitchWithMetadata = {
                ...pitchData,
                id: pitchRef.id,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
            };
            
            await setDoc(pitchRef, pitchWithMetadata);
            console.log('Pitch saved successfully with ID:', pitchRef.id);
            return pitchRef.id;
            
        } catch (error) {
            console.error('Error saving pitch:', error);
            throw error;
        }
    }

    static async getUserPitches(userId) {
        try {
            console.log('Loading pitches for user:', userId);
            
            // Method 1: Try the complex query first (with index)
            try {
                const pitchesQuery = query(
                    collection(db, 'pitches'),
                    where('userId', '==', userId),
                    orderBy('createdAt', 'desc')
                );
                
                const querySnapshot = await getDocs(pitchesQuery);
                const pitches = [];
                
                querySnapshot.forEach((doc) => {
                    const pitchData = doc.data();
                    pitches.push({
                        id: doc.id,
                        ...pitchData
                    });
                });
                
                console.log(`Found ${pitches.length} pitches for user ${userId} (with index)`);
                return pitches;
                
            } catch (indexError) {
                console.log('Index not ready, using alternative query:', indexError.message);
                
                // Method 2: Simple query without ordering
                const simpleQuery = query(
                    collection(db, 'pitches'),
                    where('userId', '==', userId)
                );
                
                const querySnapshot = await getDocs(simpleQuery);
                const pitches = [];
                
                querySnapshot.forEach((doc) => {
                    const pitchData = doc.data();
                    pitches.push({
                        id: doc.id,
                        ...pitchData
                    });
                });
                
                // Sort manually on client side
                pitches.sort((a, b) => {
                    const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
                    const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
                    return dateB - dateA; // Descending order
                });
                
                console.log(`Found ${pitches.length} pitches for user ${userId} (manual sort)`);
                return pitches;
            }
            
        } catch (error) {
            console.error('Error loading pitches:', error);
            // Return empty array instead of throwing to prevent UI breakage
            return [];
        }
    }

    static async getPitch(pitchId) {
        try {
            const pitchDoc = await getDoc(doc(db, 'pitches', pitchId));
            if (pitchDoc.exists()) {
                return {
                    id: pitchDoc.id,
                    ...pitchDoc.data()
                };
            } else {
                throw new Error('Pitch not found');
            }
        } catch (error) {
            console.error('Error getting pitch:', error);
            throw error;
        }
    }

    static async deletePitch(pitchId) {
        try {
            await deleteDoc(doc(db, 'pitches', pitchId));
            console.log('Pitch deleted:', pitchId);
        } catch (error) {
            console.error('Error deleting pitch:', error);
            throw error;
        }
    }

    static async updatePitch(pitchId, updates) {
        try {
            await updateDoc(doc(db, 'pitches', pitchId), {
                ...updates,
                updatedAt: serverTimestamp()
            });
        } catch (error) {
            console.error('Error updating pitch:', error);
            throw error;
        }
    }
}

export { PitchService };


