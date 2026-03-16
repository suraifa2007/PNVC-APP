import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

// ฟังก์ชันดึง Role ของ User หลังจาก Login
export const getUserRole = async (uid) => {
  const userDoc = await getDoc(doc(db, "users", uid));
  if (userDoc.exists()) {
    return userDoc.data().role; // คืนค่า 'admin' หรือ 'user'
  }
  return 'guest';
};