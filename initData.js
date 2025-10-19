import { db, collection, doc, setDoc, getDocs } from './firebase.js'

export class InitData {
    static async initializeIndustries() {
        const industries = [
            'technology',
            'healthcare', 
            'education',
            'finance',
            'ecommerce',
            'other'
        ];

        try {
            const industriesSnapshot = await getDocs(collection(db, 'industries'));
            
            if (industriesSnapshot.empty) {
                for (const industryName of industries) {
                    const industryRef = doc(collection(db, 'industries'));
                    await setDoc(industryRef, {
                        name: industryName,
                        createdAt: new Date()
                    });
                }
                console.log('Industries initialized');
            }
        } catch (error) {
            console.error('Error initializing industries:', error);
        }
    }
}