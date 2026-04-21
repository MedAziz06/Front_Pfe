import { Users, BookOpen, GraduationCap, DollarSign } from 'lucide-react';

export const STATS = [
  { label: 'Étudiants inscrits', value: '1 284', delta: '+12%', icon: Users, color: 'emerald' },
  { label: 'Cours actifs', value: '38', delta: '+3', icon: BookOpen, color: 'sky' },
  { label: 'Enseignants', value: '14', delta: '+2', icon: GraduationCap, color: 'violet' },
  { label: 'Revenus (DT)', value: '8 640', delta: '+18%', icon: DollarSign, color: 'amber' },
];

export const COURSES = [
  { id: 1, titre: "Tajwid — Niveau 1", enseignant: "Cheikh Mounir Ben Ali", etudiants: 312, modules: 12, statut: true, categorie: "Tajwid", niveau: "Débutant", prix: 0 },
  { id: 2, titre: "Fiqh Al-Ibadaat", enseignant: "Dr. Salma Trabelsi", etudiants: 187, modules: 18, statut: true, categorie: "Fiqh", niveau: "Intermédiaire", prix: 49 },
  { id: 3, titre: "Sira du Prophète ﷺ", enseignant: "Prof. Karim Jaziri", etudiants: 256, modules: 24, statut: true, categorie: "Sira", niveau: "Tous niveaux", prix: 39 },
  { id: 4, titre: "Tafsir Sourate Al-Baqara", enseignant: "Cheikh Mounir Ben Ali", etudiants: 94, modules: 8, statut: false, categorie: "Tafsir", niveau: "Avancé", prix: 65 },
  { id: 5, titre: "Arabe coranique — Bases", enseignant: "Dr. Ines Mansouri", etudiants: 201, modules: 16, statut: true, categorie: "Langue", niveau: "Débutant", prix: 35 },
  { id: 6, titre: "Aqida Tahawiyya", enseignant: "Prof. Karim Jaziri", etudiants: 78, modules: 10, statut: false, categorie: "Aqida", niveau: "Avancé", prix: 55 },
];

export const STUDENTS = [
  { id: 1, nom: "Ahmed Ben Salah", email: "ahmed.bs@email.com", cours: "Tajwid — Niveau 1", progression: 78, statut: true, inscrit: "12 jan 2025", certificat: false },
  { id: 2, nom: "Fatima Zahra Khalil", email: "fzk@email.com", cours: "Fiqh Al-Ibadaat", progression: 45, statut: true, inscrit: "03 fév 2025", certificat: false },
  { id: 3, nom: "Youssef Amari", email: "y.amari@email.com", cours: "Sira du Prophète ﷺ", progression: 100, statut: false, inscrit: "20 jan 2025", certificat: true },
  { id: 4, nom: "Meriem Gharbi", email: "m.gharbi@email.com", cours: "Arabe coranique", progression: 22, statut: true, inscrit: "14 mar 2025", certificat: false },
  { id: 5, nom: "Hamza Oueslati", email: "h.oueslati@email.com", cours: "Tajwid — Niveau 1", progression: 91, statut: true, inscrit: "01 jan 2025", certificat: false },
  { id: 6, nom: "Nour El Houda Bejaoui", email: "neh.b@email.com", cours: "Fiqh Al-Ibadaat", progression: 100, statut: false, inscrit: "09 nov 2024", certificat: true },
];

export const TEACHERS_PENDING = [
  { id: 1, nom: "Dr. Bilel Chaabane", email: "b.chaabane@univ.tn", specialite: "Sciences du Coran & Tajwid", experience: "12 ans", cv: true, inscrit: "10 avr 2025" },
  { id: 2, nom: "Sœur Hajer Mhiri", email: "hajer.mhiri@email.com", specialite: "Fiqh de la femme musulmane", experience: "7 ans", cv: true, inscrit: "12 avr 2025" },
  { id: 3, nom: "Cheikh Omar Ferchichi", email: "o.ferchichi@zawiya.tn", specialite: "Hadith & Aqida", experience: "20 ans", cv: false, inscrit: "15 avr 2025" },
];

export const PAYMENTS = [
  { id: 1, etudiant: "Youssef Amari", cours: "Sira du Prophète ﷺ", montant: 39, methode: "Carte", statut: "Payé", date: "20 jan 2025" },
  { id: 2, etudiant: "Fatima Zahra Khalil", cours: "Fiqh Al-Ibadaat", montant: 49, methode: "Virement", statut: "Payé", date: "03 fév 2025" },
  { id: 3, etudiant: "Meriem Gharbi", cours: "Arabe coranique", montant: 35, methode: "Carte", statut: "En attente", date: "14 mar 2025" },
  { id: 4, etudiant: "Hamza Oueslati", cours: "Tajwid — Niveau 1", montant: 0, methode: "—", statut: "Gratuit", date: "01 jan 2025" },
  { id: 5, etudiant: "Nour El Houda Bejaoui", cours: "Fiqh Al-Ibadaat", montant: 49, methode: "Carte", statut: "Payé", date: "09 nov 2024" },
];

export const QUIZ_DATA = [
  { id: 1, titre: "Quiz Tajwid — Makharej", cours: "Tajwid — Niveau 1", questions: 20, tentatives: 145, reussite: 74, duree: "20 min" },
  { id: 2, titre: "Évaluation Fiqh Salat", cours: "Fiqh Al-Ibadaat", questions: 15, tentatives: 89, reussite: 61, duree: "15 min" },
  { id: 3, titre: "QCM Sira — Époque mecquoise", cours: "Sira du Prophète ﷺ", questions: 25, tentatives: 203, reussite: 82, duree: "25 min" },
  { id: 4, titre: "Test vocabulaire arabe", cours: "Arabe coranique", questions: 30, tentatives: 67, reussite: 55, duree: "30 min" },
];

export const CERTIFICATES = [
  { id: 1, etudiant: "Youssef Amari", cours: "Sira du Prophète ﷺ", date: "15 mar 2025", score: 94, delivre: true },
  { id: 2, etudiant: "Nour El Houda Bejaoui", cours: "Fiqh Al-Ibadaat", date: "28 fév 2025", score: 88, delivre: true },
  { id: 3, etudiant: "Hamza Oueslati", cours: "Tajwid — Niveau 1", date: "—", score: 91, delivre: false },
];

export const MODULES_SAMPLE = [
  { id: 1, titre: "Introduction au Tajwid", type: "video", duree: "18 min", ordre: 1, publie: true },
  { id: 2, titre: "Les points d'articulation", type: "video", duree: "24 min", ordre: 2, publie: true },
  { id: 3, titre: "Support PDF — Tableau Makharej", type: "pdf", duree: "—", ordre: 3, publie: true },
  { id: 4, titre: "Exercices de récitation", type: "audio", duree: "12 min", ordre: 4, publie: false },
  { id: 5, titre: "Quiz de compréhension", type: "quiz", duree: "20 min", ordre: 5, publie: true },
];
