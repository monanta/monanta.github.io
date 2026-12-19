/* ============================================================
   DAFTAR MATERI
   ------------------------------------------------------------
   INI SATU-SATUNYA BERKAS YANG PERLU DIUBAH untuk menambah
   materi baru. Salin satu blok { ... } di bawah, ubah
   isinya, lalu taruh folder materinya di sebelah berkas ini.

   Arti tiap kolom:
     folder   nama folder materi, relatif terhadap halaman ini.
              Isi null bila materinya belum ada — kartunya tetap
              tampil, tetapi ditandai "belum tersedia".
     kode     kode materi; kosongkan dengan '' bila tak ada.
     nama     judul materi.
     bidang   label kelompok, dipakai untuk mengelompokkan kartu.
     ringkas  satu kalimat tentang isinya.
     topik    daftar kata kunci; muncul sebagai label dan ikut dicari.
     statistik  angka yang ingin dipamerkan di kartu, bebas.
                Contoh: { modul: 14, demo: 20, soal: 125 }
     warna    'biru' | 'jingga' | 'ungu' | 'hijau' | 'merah'
   ============================================================ */

window.KULIAH = {
  pemilik: '',
  program: 'Materi belajar terbuka · kecerdasan artifisial & machine learning',

  matakuliah: [

    {
      folder: 'prinsip-kecerdasan-artifisial',
      kode: '',
      nama: 'Prinsip Kecerdasan Artifisial',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Pengenalan pola, sinyal 1D, fusi fitur, adversarial ML, algoritma klasik, sampai RAG.',
      topik: ['Pattern Recognition', 'Sinyal 1D', 'Feature Fusion', 'Multimodal Fusion',
              'Adversarial ML', 'Regresi', 'SVM', 'Random Forest', 'XGBoost', 'DBSCAN', 'NLP', 'RAG'],
      statistik: { modul: 14, demo: 20, soal: 125, kartu: 61 },
      warna: 'biru'
    },

    {
      folder: 'pembelajaran-mesin-dan-aplikasinya',
      kode: '',
      nama: 'Pembelajaran Mesin dan Aplikasinya',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'k-NN, decision tree, SVM, ensemble, clustering, plus studi kasus hackathon dan fraud detection.',
      topik: ['k-NN', 'Decision Tree', 'SVM', 'Ensemble', 'Bagging', 'Boosting',
              'K-Means', 'DBSCAN', 'Fraud Detection', 'Cross-Validation'],
      statistik: { topik: 10, lab: 26, soal: '140+' },
      warna: 'hijau'
    },

    {
      folder: 'metodologi-riset-kecerdasan-artifisial',
      kode: '',
      nama: 'Metodologi Riset Kecerdasan Artifisial',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Menyusun proposal riset AI Bab 1–4, mengelola sitasi, lalu menulis paper dan menghadapi peer-review.',
      topik: ['Rumusan Masalah', 'Tinjauan Pustaka', 'SOTA', 'Desain Eksperimen', 'Data Leakage',
              'Mendeley', 'h-index', 'Jurnal Predator', 'Abstrak', 'Ablation Study', 'Rebuttal', 'Trik UAS'],
      statistik: { topik: 10, alat: 15, soal: 58, kartu: 54 },
      warna: 'merah'
    },

    {
      folder: 'sains-dan-analisis-data',
      kode: '',
      nama: 'Sains dan Analisis Data',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Taksonomi analisis data, delapan dimensi ML, protokol evaluasi bebas kebocoran, visualisasi dan storytelling, sampai deployment dan drift.',
      topik: ['Taksonomi Analisis Data', 'Delapan Dimensi ML', 'Data Leakage', 'Nested CV',
              'Kalibrasi', 'Uji Statistik Model', 'Visualisasi Data', 'Data Storytelling',
              'MLOps', 'Concept Drift'],
      statistik: { modul: 5, soal: 61, kartu: 28 },
      warna: 'jingga'
    },

    {
      folder: 'rekayasa-agen-ai',
      kode: '',
      nama: 'Rekayasa Agen AI',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Empat belas misi membangun sistem AI yang bertindak: workflow vs agen, RAG dan HNSW, tool use dan MCP, memori, multi-agen, evaluasi, internal LLM, framework, pola desain, optimisasi, data, keselamatan, agen koding, sampai agen proaktif.',
      topik: ['Agentic AI', 'Workflow vs Agen', 'RAG', 'Chunking', 'HNSW', 'ColBERT', 'BM25',
              'Tool Use', 'Function Calling', 'MCP', 'Agent Memory', 'MemGPT', 'Multi-Agent',
              'A2A', 'Orkestrasi', 'DSPy', 'LangGraph', 'ReAct', 'Context Engineering',
              'GEPA', 'GRPO', 'Reward Hacking', 'Prompt Injection', 'LLM-as-Judge', 'pass@k',
              'SWE-agent', 'Agen Proaktif'],
      statistik: { misi: 14, lab: 30, soal: 132, kartu: 121 },
      warna: 'biru'
    },

    {
      folder: 'rag-dari-nol',
      kode: '',
      nama: 'RAG dari Nol',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Enam misi bergaya game tentang Retrieval-Augmented Generation dalam bahasa sehari-hari, disusun dari materi kuliah CMU, Stanford, UW, Princeton, dan Columbia: chunking, BM25 dan embedding, reranking, evaluasi, sampai Self-RAG dan agentic RAG.',
      topik: ['RAG', 'Chunking', 'Contextual Retrieval', 'BM25', 'Embedding', 'DPR', 'HNSW',
              'Hybrid Search', 'RRF', 'Cross-Encoder', 'ColBERT', 'Lost in the Middle',
              'RAGAS', 'Faithfulness', 'Self-RAG', 'CRAG', 'Agentic RAG', 'GraphRAG', 'Prompt Injection'],
      statistik: { misi: 6, lab: 22, soal: 125, kartu: 18 },
      warna: 'hijau'
    },

    /* ---- Materi yang sedang disiapkan. ---- */

    {
      folder: 'agen-cerdas-enterprise',
      kode: '',
      nama: 'Agen Cerdas Enterprise',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Tujuh misi bergaya game tentang sistem agentic AI enterprise: manusia dan agen, ekosistem lintas perusahaan, integrasi dan tata kelola, perencanaan adaptif, RAG, embodied AI, sampai proyek ekosistem.',
      topik: ['Human-in-the-Loop', 'Co-Intelligence',
              'Interoperabilitas', 'MCP', 'A2A', 'Tata Kelola Agen', 'Adaptive Planning', 'Agentic RAG',
              'Knowledge Graph', 'Embodied AI'],
      statistik: { misi: 7, panduan: 2, lab: 42, soal: 139 },
      warna: 'ungu'
    },

    {
      folder: null,
      kode: '',
      nama: 'Sistem Terinspirasi Makhluk Hidup',
      bidang: 'Kecerdasan Artifisial',
      ringkas: 'Algoritma yang meniru perilaku dan mekanisme makhluk hidup.',
      topik: ['Bio-inspired', 'Swarm', 'Clustering'],
      statistik: null,
      warna: 'ungu'
    }

  ]
};
