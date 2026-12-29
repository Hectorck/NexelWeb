import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { Currency } from "./types";

const COLLECTION = "monedas";

// Crear moneda
export async function crearMoneda(monedas: Omit<Currency, "id" | "fechaCreacion">): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...monedas,
    fechaCreacion: serverTimestamp(),
  });
  return docRef.id;
}

// Obtener todas las monedas
export async function obtenerMonedas(): Promise<(Currency & { id: string })[]> {
  const snapshot = await getDocs(collection(db, COLLECTION));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Currency & { id: string }));
}

// Obtener monedas activas
export async function obtenerMonedasActivas(): Promise<(Currency & { id: string })[]> {
  const q = query(collection(db, COLLECTION), where("activo", "==", true));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Currency & { id: string }));
}

// Obtener moneda por ID
export async function obtenerMonedaPorId(id: string): Promise<(Currency & { id: string }) | null> {
  const docSnap = await getDoc(doc(db, COLLECTION, id));
  if (!docSnap.exists()) return null;
  return { id: docSnap.id, ...docSnap.data() } as Currency & { id: string };
}

// Actualizar moneda
export async function actualizarMoneda(id: string, data: Partial<Currency>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), data);
}

// Eliminar moneda
export async function eliminarMoneda(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

// Obtener moneda por código de país ISO
export async function obtenerMonedaPorPaisISO(codigoISO: string): Promise<(Currency & { id: string }) | null> {
  const q = query(collection(db, COLLECTION), where("codigoISO", "==", codigoISO));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Currency & { id: string };
}

// Datos iniciales de monedas para países de Latinoamérica, México, Cuba y España
export const monedasIniciales: Omit<Currency, "id" | "fechaCreacion">[] = [
  // Latinoamérica
  { pais: "Argentina", codigoISO: "AR", moneda: "Peso Argentino", simbolo: "$", codigoMoneda: "ARS", activo: true },
  { pais: "Bolivia", codigoISO: "BO", moneda: "Boliviano", simbolo: "Bs", codigoMoneda: "BOB", activo: true },
  { pais: "Brasil", codigoISO: "BR", moneda: "Real Brasileño", simbolo: "R$", codigoMoneda: "BRL", activo: true },
  { pais: "Chile", codigoISO: "CL", moneda: "Peso Chileno", simbolo: "$", codigoMoneda: "CLP", activo: true },
  { pais: "Colombia", codigoISO: "CO", moneda: "Peso Colombiano", simbolo: "$", codigoMoneda: "COP", activo: true },
  { pais: "Costa Rica", codigoISO: "CR", moneda: "Colón Costarricense", simbolo: "₡", codigoMoneda: "CRC", activo: true },
  { pais: "Cuba", codigoISO: "CU", moneda: "Peso Cubano", simbolo: "$", codigoMoneda: "CUP", activo: true },
  { pais: "Ecuador", codigoISO: "EC", moneda: "Dólar Estadounidense", simbolo: "$", codigoMoneda: "USD", activo: true },
  { pais: "El Salvador", codigoISO: "SV", moneda: "Dólar Estadounidense", simbolo: "$", codigoMoneda: "USD", activo: true },
  { pais: "Guatemala", codigoISO: "GT", moneda: "Quetzal", simbolo: "Q", codigoMoneda: "GTQ", activo: true },
  { pais: "Honduras", codigoISO: "HN", moneda: "Lempira", simbolo: "L", codigoMoneda: "HNL", activo: true },
  { pais: "México", codigoISO: "MX", moneda: "Peso Mexicano", simbolo: "$", codigoMoneda: "MXN", activo: true },
  { pais: "Nicaragua", codigoISO: "NI", moneda: "Córdoba", simbolo: "C$", codigoMoneda: "NIO", activo: true },
  { pais: "Panamá", codigoISO: "PA", moneda: "Balboa", simbolo: "B/.", codigoMoneda: "PAB", activo: true },
  { pais: "Paraguay", codigoISO: "PY", moneda: "Guaraní", simbolo: "₲", codigoMoneda: "PYG", activo: true },
  { pais: "Perú", codigoISO: "PE", moneda: "Sol Peruano", simbolo: "S/", codigoMoneda: "PEN", activo: true },
  { pais: "República Dominicana", codigoISO: "DO", moneda: "Peso Dominicano", simbolo: "RD$", codigoMoneda: "DOP", activo: true },
  { pais: "Uruguay", codigoISO: "UY", moneda: "Peso Uruguayo", simbolo: "$", codigoMoneda: "UYU", activo: true },
  { pais: "Venezuela", codigoISO: "VE", moneda: "Bolívar Soberano", simbolo: "Bs", codigoMoneda: "VES", activo: true },
  // Europa
  { pais: "España", codigoISO: "ES", moneda: "Euro", simbolo: "€", codigoMoneda: "EUR", activo: true },
  // Otros países importantes
  { pais: "Estados Unidos", codigoISO: "US", moneda: "Dólar Estadounidense", simbolo: "$", codigoMoneda: "USD", activo: true },
];

// Inicializar monedas en Firestore (solo si no existen)
export async function inicializarMonedas(): Promise<void> {
  try {
    const monedasExistentes = await obtenerMonedas();

    if (monedasExistentes.length === 0) {
      console.log("🌍 Inicializando monedas en Firestore...");
      for (const moneda of monedasIniciales) {
        await crearMoneda(moneda);
      }
      console.log("✅ Monedas inicializadas correctamente");
    } else {
      console.log("ℹ️ Las monedas ya existen en Firestore");
    }
  } catch (error) {
    console.error("❌ Error al inicializar monedas:", error);
    throw error;
  }
}
