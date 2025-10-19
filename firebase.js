// Import Firebase SDKs from CDN
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js'
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js'
import { 
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js'

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyBgO8K1-Ht020BOaWu2zcEOMMvaonufSCw",
  authDomain: "pitch-craft-57b2c.firebaseapp.com",
  projectId: "pitch-craft-57b2c",
  storageBucket: "pitch-craft-57b2c.appspot.com",
  messagingSenderId: "781235389119",
  appId: "1:781235389119:web:43af19aa230a834b083c0a",
  measurementId: "G-9CV8PD9XEJ"
};

// Initialize Firebase
let app, auth, db;

try {
    console.log('🔄 Initializing Firebase...');
    app = initializeApp(firebaseConfig);
    console.log('✅ Firebase App initialized');
    
    auth = getAuth(app);
    console.log('✅ Firebase Auth initialized');
    
    db = getFirestore(app);
    console.log('✅ Firestore Database initialized');
    
} catch (error) {
    console.error('❌ Firebase initialization failed:', error);
}

// Add this function to firebase.js
export async function testFirestoreConnection() {
    try {
        console.log('🧪 Testing Firestore connection...');
        
        // Create a test document
        const testRef = doc(collection(db, 'connection_test'));
        await setDoc(testRef, {
            test: true,
            timestamp: serverTimestamp(),
            message: 'Firestore connection test'
        });
        console.log('✅ Firestore write test: PASSED');
        
        // Read it back
        const testDoc = await getDoc(testRef);
        if (testDoc.exists()) {
            console.log('✅ Firestore read test: PASSED');
        }
        
        // Clean up
        await deleteDoc(testRef);
        console.log('✅ Firestore test cleanup: DONE');
        
        return true;
    } catch (error) {
        console.error('❌ Firestore connection test failed:', error);
        return false;
    }
}
// Export Firebase services
export { 
    app,
    auth, 
    db,
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    collection,
    doc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
};









