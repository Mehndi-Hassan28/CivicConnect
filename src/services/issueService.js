import { collection, addDoc, query, where, getDocs, orderBy, serverTimestamp, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "./firebase";

const issuesRef = collection(db, "issues");

/**
 * Create a new issue.
 * Accepts optional latitude, longitude, readableAddress for geo-tagged issues.
 */
export const createIssue = async ({
  title,
  description,
  location,
  category,
  userId,
  latitude = null,
  longitude = null,
  readableAddress = null,
}) => {
  try {
    const userEmail = auth.currentUser?.email || "";
    const docRef = await addDoc(issuesRef, {
      userId,
      userEmail,
      title,
      description,
      category,
      location,
      latitude,
      longitude,
      readableAddress,
      status: "pending",
      createdAt: serverTimestamp(),
    });

    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const getIssuesByUser = async (userId) => {
  const q = query(issuesRef, where("userId", "==", userId), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

/**
 * Real-time listener for ALL issues that have geo coordinates.
 * Used by the Live Map to show markers.
 * Returns an unsubscribe function.
 */
export const subscribeToGeoIssues = (callback) => {
  // Listen to all issues – filter in the callback for those with coords
  const q = query(issuesRef, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((issue) => issue.latitude != null && issue.longitude != null);
    callback(data);
  });
};

export const updateIssueStatus = async (id, status) => {
  const docRef = doc(db, "issues", id);
  await updateDoc(docRef, { status });
};
