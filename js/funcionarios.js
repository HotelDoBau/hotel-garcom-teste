import {
    db,
    collection,
    doc,
    getDoc,
    getDocs,
    addDoc,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from "./firebase.js";


// =====================================================
// SISTEMA DE FUNCIONÁRIOS
// =====================================================

console.log(
    "Módulo de funcionários carregado."
);
